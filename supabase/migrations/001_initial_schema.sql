-- ============================================================================
-- AgriConnect AI — 001_initial_schema.sql
-- Core Trading, Live Bidding, Buyer Prepaid Wallet, Rewards & Equipment Tables
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. User Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin')) DEFAULT 'farmer',
  full_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  location TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  primary_crops TEXT[] DEFAULT '{}',
  farm_size_acres NUMERIC(10, 2) DEFAULT 0,
  business_name TEXT,
  gst_number TEXT,
  verified_contact BOOLEAN NOT NULL DEFAULT false,
  platform_verified BOOLEAN NOT NULL DEFAULT false,
  profile_completeness INTEGER NOT NULL DEFAULT 60 CHECK (profile_completeness BETWEEN 0 AND 100),
  reward_points INTEGER NOT NULL DEFAULT 100 CHECK (reward_points >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Crop Listings
CREATE TABLE IF NOT EXISTS public.crop_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  variety TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Grains',
  quantity_quintals NUMERIC(10, 2) NOT NULL CHECK (quantity_quintals > 0),
  min_acceptable_price NUMERIC(12, 2) NOT NULL CHECK (min_acceptable_price > 0),
  quality_grade TEXT NOT NULL CHECK (quality_grade IN ('A', 'B', 'C')) DEFAULT 'A',
  harvest_date DATE NOT NULL,
  location TEXT NOT NULL,
  district TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  description TEXT DEFAULT '',
  image_urls TEXT[] DEFAULT '{}',
  status TEXT NOT NULL CHECK (status IN ('open', 'closed', 'sold', 'cancelled')) DEFAULT 'open',
  highest_bid NUMERIC(12, 2) DEFAULT 0,
  bid_count INTEGER NOT NULL DEFAULT 0,
  ends_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '72 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crop_listings_farmer ON public.crop_listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crop_listings_status ON public.crop_listings(status);
CREATE INDEX IF NOT EXISTS idx_crop_listings_crop ON public.crop_listings(crop_name);

-- 3. Live Competitive Bids
CREATE TABLE IF NOT EXISTS public.bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.crop_listings(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  price_per_quintal NUMERIC(12, 2) NOT NULL CHECK (price_per_quintal > 0),
  quantity_quintals NUMERIC(10, 2) NOT NULL CHECK (quantity_quintals > 0),
  total_amount NUMERIC(14, 2) GENERATED ALWAYS AS (price_per_quintal * quantity_quintals) STORED,
  delivery_terms TEXT NOT NULL DEFAULT 'Farm-gate pickup within 48 hours',
  notes TEXT DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('active', 'outbid', 'accepted', 'rejected', 'withdrawn')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bids_listing ON public.bids(listing_id, price_per_quintal DESC);
CREATE INDEX IF NOT EXISTS idx_bids_buyer ON public.bids(buyer_id);

-- 4. Completed & Settled Transactions
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.crop_listings(id) ON DELETE RESTRICT,
  bid_id UUID NOT NULL REFERENCES public.bids(id) ON DELETE RESTRICT,
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  crop_name TEXT NOT NULL,
  quantity_quintals NUMERIC(10, 2) NOT NULL,
  price_per_quintal NUMERIC(12, 2) NOT NULL,
  total_amount NUMERIC(14, 2) NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'paid', 'refunded')) DEFAULT 'pending',
  settlement_method TEXT NOT NULL DEFAULT 'buyer_prepaid_wallet',
  receipt_number TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_farmer ON public.transactions(farmer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_buyer ON public.transactions(buyer_id);

-- 5. Buyer Prepaid Wallets (Buyers only)
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  balance NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  low_balance_threshold NUMERIC(12, 2) NOT NULL DEFAULT 25000,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('topup', 'payment', 'refund', 'hold')),
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL DEFAULT 'UPI Sandbox',
  reference_id TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'pending', 'failed')) DEFAULT 'completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_tx_buyer ON public.wallet_transactions(buyer_id, created_at DESC);

-- 6. Farmer Reward & Loyalty Points Ledger (Loyalty credits only, not loans/cash credit)
CREATE TABLE IF NOT EXISTS public.reward_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('registration', 'profile_completion', 'listing_created', 'transaction_completed', 'accuracy_bonus', 'redemption')),
  description TEXT NOT NULL,
  reference_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reward_ledger_farmer ON public.reward_ledger(farmer_id, created_at DESC);

-- 7. Agricultural Tools & Equipment Marketplace
CREATE TABLE IF NOT EXISTS public.equipment_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('tools', 'seeds', 'fertilizers', 'equipment')),
  brand TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  discount_percent INTEGER NOT NULL DEFAULT 0 CHECK (discount_percent BETWEEN 0 AND 80),
  is_sponsored_offer BOOLEAN NOT NULL DEFAULT false,
  sponsor_tag TEXT DEFAULT '',
  max_points_redeemable INTEGER NOT NULL DEFAULT 500,
  points_value_inr NUMERIC(8, 2) NOT NULL DEFAULT 1.0,
  stock INTEGER NOT NULL DEFAULT 50 CHECK (stock >= 0),
  description TEXT NOT NULL,
  specs TEXT[] DEFAULT '{}',
  image_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.equipment_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.equipment_products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL,
  points_used INTEGER NOT NULL DEFAULT 0 CHECK (points_used >= 0),
  discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  final_amount NUMERIC(12, 2) NOT NULL CHECK (final_amount >= 0),
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'dispatched', 'delivered', 'cancelled')) DEFAULT 'confirmed',
  shipping_address TEXT NOT NULL,
  tracking_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Platform Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('bid', 'transaction', 'wallet', 'reward', 'weather', 'system')) DEFAULT 'system',
  link TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

-- Enable Realtime on key trading tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.crop_listings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bids;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
