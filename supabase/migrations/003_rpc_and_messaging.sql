-- ============================================================================
-- AgriConnect AI — 003_rpc_and_messaging.sql
-- Atomic Bid Acceptance RPC, Direct Farmer-Buyer Messaging, Duplicate Safeguards
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.listing_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.crop_listings(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.listing_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "listing_messages_parties" ON public.listing_messages FOR ALL USING (
  auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_admin()
);

-- Prevent duplicate transactions for the same listing
ALTER TABLE public.transactions
  DROP CONSTRAINT IF EXISTS transactions_unique_listing;
ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_unique_listing UNIQUE (listing_id);

-- Atomic Bid Acceptance RPC (prevents simultaneous race-condition acceptance)
CREATE OR REPLACE FUNCTION public.accept_bid_atomic(p_bid_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_bid public.bids%ROWTYPE;
  v_listing public.crop_listings%ROWTYPE;
  v_tx_id UUID;
  v_receipt TEXT;
  v_wallet public.wallets%ROWTYPE;
  v_paid BOOLEAN := false;
BEGIN
  SELECT * INTO v_bid FROM public.bids WHERE id = p_bid_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Bid not found';
  END IF;

  SELECT * INTO v_listing FROM public.crop_listings WHERE id = v_bid.listing_id FOR UPDATE;
  IF NOT FOUND OR v_listing.status <> 'open' THEN
    RAISE EXCEPTION 'Listing is not open for acceptance';
  END IF;

  IF v_listing.farmer_id <> auth.uid() AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only the listing owner can accept a bid';
  END IF;

  v_receipt := 'AGC-RCPT-' || EXTRACT(YEAR FROM NOW())::TEXT || '-' || FLOOR(1000 + RANDOM() * 9000)::TEXT;

  SELECT * INTO v_wallet FROM public.wallets WHERE buyer_id = v_bid.buyer_id FOR UPDATE;
  IF FOUND AND v_wallet.balance >= v_bid.total_amount THEN
    UPDATE public.wallets SET balance = balance - v_bid.total_amount, updated_at = NOW() WHERE id = v_wallet.id;
    INSERT INTO public.wallet_transactions (wallet_id, buyer_id, type, amount, payment_method, reference_id, description)
    VALUES (v_wallet.id, v_bid.buyer_id, 'payment', v_bid.total_amount, 'Prepaid Wallet Settlement', v_receipt, 'Atomic trade settlement');
    v_paid := true;
  END IF;

  UPDATE public.bids SET status = 'accepted', updated_at = NOW() WHERE id = v_bid.id;
  UPDATE public.bids SET status = 'rejected', updated_at = NOW() WHERE listing_id = v_listing.id AND id <> v_bid.id;
  UPDATE public.crop_listings SET status = 'sold', highest_bid = v_bid.price_per_quintal, updated_at = NOW() WHERE id = v_listing.id;

  INSERT INTO public.transactions (
    listing_id, bid_id, farmer_id, buyer_id, crop_name, quantity_quintals,
    price_per_quintal, total_amount, payment_status, settlement_method, receipt_number
  ) VALUES (
    v_listing.id, v_bid.id, v_listing.farmer_id, v_bid.buyer_id, v_listing.crop_name,
    v_bid.quantity_quintals, v_bid.price_per_quintal, v_bid.total_amount,
    CASE WHEN v_paid THEN 'paid' ELSE 'pending' END,
    CASE WHEN v_paid THEN 'buyer_prepaid_wallet' ELSE 'escrow_pending' END,
    v_receipt
  ) RETURNING id INTO v_tx_id;

  -- Award farmer loyalty points (idempotent per transaction)
  INSERT INTO public.reward_ledger (farmer_id, points, action_type, description, reference_id)
  VALUES (v_listing.farmer_id, 350, 'transaction_completed', 'Trade confirmed: ' || v_receipt, v_tx_id::TEXT);

  UPDATE public.profiles SET reward_points = reward_points + 350 WHERE id = v_listing.farmer_id;

  RETURN v_tx_id;
END;
$$;
