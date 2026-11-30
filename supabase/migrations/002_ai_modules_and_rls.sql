-- ============================================================================
-- AgriConnect AI — 002_ai_modules_and_rls.sql
-- Advanced AI Innovation Tables + Strict Row Level Security (RLS) Policies
-- ============================================================================

-- 1. AI Crop Doctor Diagnoses
CREATE TABLE IF NOT EXISTS public.crop_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  image_url TEXT,
  possible_issue TEXT NOT NULL,
  confidence TEXT NOT NULL,
  uncertainty_note TEXT NOT NULL,
  visible_symptoms TEXT[] NOT NULL DEFAULT '{}',
  recommended_actions TEXT[] NOT NULL DEFAULT '{}',
  prevention_guidance TEXT[] NOT NULL DEFAULT '{}',
  expert_consultation_note TEXT NOT NULL,
  ai_provider TEXT NOT NULL DEFAULT 'gemini-server',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crop_diagnoses_user ON public.crop_diagnoses(user_id, created_at DESC);

-- 2. Agri AI Copilot Sessions & Messages
CREATE TABLE IF NOT EXISTS public.ai_chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Agri AI Consultation',
  language TEXT NOT NULL DEFAULT 'en',
  active_agent TEXT NOT NULL DEFAULT 'orchestrator',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.ai_chat_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  agent_used TEXT DEFAULT 'orchestrator',
  content TEXT NOT NULL,
  structured_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_messages_session ON public.ai_chat_messages(session_id, created_at ASC);

-- 3. Market Price History (Reference / Agmarknet / Demo-labelled Datasets)
CREATE TABLE IF NOT EXISTS public.market_price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_name TEXT NOT NULL,
  market_name TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  min_price NUMERIC(10, 2) NOT NULL,
  modal_price NUMERIC(10, 2) NOT NULL,
  max_price NUMERIC(10, 2) NOT NULL,
  arrivals_quintals NUMERIC(10, 2) DEFAULT 0,
  data_source TEXT NOT NULL DEFAULT 'Sample Agmarknet Reference',
  recorded_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_market_price_crop ON public.market_price_history(crop_name, recorded_date DESC);

-- 4. Weather & Crop Risk Alerts
CREATE TABLE IF NOT EXISTS public.weather_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  crop_name TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'moderate', 'high')) DEFAULT 'moderate',
  title TEXT NOT NULL,
  advisory TEXT NOT NULL,
  irrigation_tip TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Open-Meteo Advisory Engine',
  valid_until TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_weather_alerts_location ON public.weather_alerts(district, state);

-- 5. AI Crop Quality Grading Assessments
CREATE TABLE IF NOT EXISTS public.quality_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.crop_listings(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  image_url TEXT,
  colour_score TEXT NOT NULL,
  size_score TEXT NOT NULL,
  uniformity_score TEXT NOT NULL,
  visible_damage TEXT NOT NULL,
  defects TEXT[] DEFAULT '{}',
  provisional_grade TEXT NOT NULL CHECK (provisional_grade IN ('Grade A (Provisional)', 'Grade B (Provisional)', 'Grade C (Provisional)')),
  explanation TEXT NOT NULL,
  disclaimer TEXT NOT NULL DEFAULT 'AI visual estimate only — not an official Agmark or government laboratory certification.',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quality_assessments_user ON public.quality_assessments(user_id, created_at DESC);

-- 6. Smart Logistics Requests (Post-Trade Fulfillment)
CREATE TABLE IF NOT EXISTS public.logistics_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
  farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  distance_km NUMERIC(8, 2) NOT NULL DEFAULT 0,
  estimated_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,
  estimated_delivery_hours INTEGER NOT NULL DEFAULT 24,
  status TEXT NOT NULL CHECK (status IN ('quote', 'scheduled', 'in_transit', 'delivered')) DEFAULT 'scheduled',
  tracking_code TEXT NOT NULL,
  net_farmer_proceeds NUMERIC(14, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logistics_transaction ON public.logistics_requests(transaction_id);

-- 7. User Trust Reviews & Feedback
CREATE TABLE IF NOT EXISTS public.user_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (transaction_id, reviewer_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logistics_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reviews ENABLE ROW LEVEL SECURITY;

-- Helper function for admin check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Profiles: public read of trust/display fields; users edit own; admins manage all
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Crop listings: public read; farmers create/update own; admins manage all
CREATE POLICY "listings_select_all" ON public.crop_listings FOR SELECT USING (true);
CREATE POLICY "listings_insert_farmer" ON public.crop_listings FOR INSERT WITH CHECK (auth.uid() = farmer_id);
CREATE POLICY "listings_update_owner_or_admin" ON public.crop_listings FOR UPDATE USING (auth.uid() = farmer_id OR public.is_admin());

-- Bids: public read for live bidding transparency; buyers insert own; farmer or buyer or admin updates status
CREATE POLICY "bids_select_all" ON public.bids FOR SELECT USING (true);
CREATE POLICY "bids_insert_buyer" ON public.bids FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "bids_update_parties" ON public.bids FOR UPDATE USING (
  auth.uid() = buyer_id
  OR EXISTS (SELECT 1 FROM public.crop_listings l WHERE l.id = listing_id AND l.farmer_id = auth.uid())
  OR public.is_admin()
);

-- Transactions: farmer, buyer, or admin
CREATE POLICY "transactions_select_parties" ON public.transactions FOR SELECT USING (
  auth.uid() = farmer_id OR auth.uid() = buyer_id OR public.is_admin()
);
CREATE POLICY "transactions_insert_parties" ON public.transactions FOR INSERT WITH CHECK (
  auth.uid() = farmer_id OR auth.uid() = buyer_id OR public.is_admin()
);
CREATE POLICY "transactions_update_parties" ON public.transactions FOR UPDATE USING (
  auth.uid() = farmer_id OR auth.uid() = buyer_id OR public.is_admin()
);

-- Wallets & Wallet Transactions: buyer owner or admin only
CREATE POLICY "wallets_owner_or_admin" ON public.wallets FOR ALL USING (auth.uid() = buyer_id OR public.is_admin());
CREATE POLICY "wallet_tx_owner_or_admin" ON public.wallet_transactions FOR ALL USING (auth.uid() = buyer_id OR public.is_admin());

-- Reward Ledger: farmer owner or admin
CREATE POLICY "reward_ledger_select_owner" ON public.reward_ledger FOR SELECT USING (auth.uid() = farmer_id OR public.is_admin());
CREATE POLICY "reward_ledger_insert_owner" ON public.reward_ledger FOR INSERT WITH CHECK (auth.uid() = farmer_id OR public.is_admin());

-- Equipment Products & Orders
CREATE POLICY "equipment_products_read_all" ON public.equipment_products FOR SELECT USING (true);
CREATE POLICY "equipment_products_admin_write" ON public.equipment_products FOR ALL USING (public.is_admin());
CREATE POLICY "equipment_orders_owner" ON public.equipment_orders FOR ALL USING (auth.uid() = user_id OR public.is_admin());

-- Notifications
CREATE POLICY "notifications_owner" ON public.notifications FOR ALL USING (auth.uid() = user_id OR public.is_admin());

-- AI Crop Doctor & Quality Assessments (User owns their AI reports)
CREATE POLICY "crop_diagnoses_owner" ON public.crop_diagnoses FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "quality_assessments_read" ON public.quality_assessments FOR SELECT USING (true);
CREATE POLICY "quality_assessments_write" ON public.quality_assessments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "quality_assessments_modify" ON public.quality_assessments FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

-- AI Chat Sessions & Messages
CREATE POLICY "ai_sessions_owner" ON public.ai_chat_sessions FOR ALL USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "ai_messages_owner" ON public.ai_chat_messages FOR ALL USING (auth.uid() = user_id OR public.is_admin());

-- Market Price History & Weather Alerts (Public read; admin write)
CREATE POLICY "market_prices_read_all" ON public.market_price_history FOR SELECT USING (true);
CREATE POLICY "market_prices_admin_write" ON public.market_price_history FOR ALL USING (public.is_admin());
CREATE POLICY "weather_alerts_read_all" ON public.weather_alerts FOR SELECT USING (true);
CREATE POLICY "weather_alerts_admin_write" ON public.weather_alerts FOR ALL USING (public.is_admin());

-- Logistics Requests & Reviews
CREATE POLICY "logistics_parties" ON public.logistics_requests FOR ALL USING (
  auth.uid() = farmer_id OR auth.uid() = buyer_id OR public.is_admin()
);
CREATE POLICY "reviews_read_all" ON public.user_reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert_author" ON public.user_reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);
