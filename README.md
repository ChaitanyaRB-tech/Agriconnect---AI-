# AgriConnect AI — An Intelligent Farmer-to-Market Direct Trading and Bidding Platform

**Tagline:** *From Farm to Fair Price. Powered by AI.*  
**Domain:** Agriculture | **Theme:** Agentic AI, GenAI, Machine Learning, Multilingual NLP, Digital Agriculture, E-Commerce & FinTech

AgriConnect AI is a stock-market-inspired agricultural trading ecosystem connecting Indian farmers directly with verified buyers, wholesalers, retailers, and agri-enterprises—eliminating unnecessary commission intermediaries while equipping farmers with multilingual voice AI, vision-based crop disease assessment, smart market intelligence, loyalty rewards, and an integrated agricultural input marketplace.

---

## Core Modules & Capabilities

1. **Role-Based Portals (Farmer, Buyer, Admin)**
   - **Free Farmer Registration & Portal:** Large touch targets, simple navigation, zero registration or listing fees.
   - **Buyer Trading Terminal:** Advanced crop search, order-book live bidding, bid history, market comparisons, and a dedicated **Buyer Prepaid Sandbox Wallet**.
   - **Admin Governance Console:** User verification moderation, crop listing moderation, bid monitoring, transaction/refund audits, equipment catalog & sponsored offer management.

2. **Stock-Market-Style Live Bidding & Atomic Settlement**
   - Competing buyers bid in real time over minimum acceptable floor prices.
   - Live cross-tab state synchronization via `BroadcastChannel` + `localStorage` out-of-the-box, with **Supabase Realtime** + atomic PostgreSQL RPC (`accept_bid_atomically`) included in `supabase/migrations/`.
   - Farmers retain full control to accept or reject any offer; accepting one bid atomically closes the listing, rejects competing bids, records a persistent transaction, issues loyalty points, and notifies both parties.

3. **8-Agent AI Agricultural Copilot (`/api/ai/copilot`)**
   - Central orchestrator routing user queries across 8 specialized agents:
     1. Crop Doctor Agent
     2. Market Intelligence Agent
     3. Selling Strategy Agent
     4. Buyer Negotiation Agent
     5. Weather Advisory Agent
     6. Logistics Agent
     7. Marketplace Support Agent
     8. Language Assistant Agent
   - Grounded in real user listings, bids, wallet balance, and market data (never invents user balances or trades).

4. **AI Crop Doctor & Provisional Quality Grading (`/api/ai/crop-doctor`, `/api/ai/quality-grade`)**
   - Vision-capable Gemini integration (`GEMINI_API_KEY` server-side) with structured agricultural safety disclaimers: distinguishes AI-assisted visual assessments from confirmed diagnoses, surfaces uncertainty, and avoids unsupported pesticide dosages.

5. **22 Scheduled Indian Languages & Voice Interaction**
   - Language selector covering English + all 22 Eighth Schedule Indian languages, with priority full UI and browser Web Speech (`en-IN`, `kn-IN`, `hi-IN`) plus server-side **Bhashini ULCA** readiness endpoint (`/api/ai/bhashini`).

6. **Smart Selling Predictor, Leaflet Market Finder & Weather Advisor**
   - Interactive OpenStreetMap / Leaflet market recommender ranking mandis by **estimated net revenue** (price minus freight estimate), alongside Recharts historical trends and weather risk advisories.

7. **Farmer Loyalty Rewards & Equipment Marketplace**
   - Loyalty credits (explicitly non-loan, non-cash platform credits) earned on profile completion, listing creation, and completed trades, redeemable for discounts on seeds, tools, fertilizers, and company-sponsored offers.

8. **Buyer Prepaid Wallet (Sandbox)**
   - Exclusive to buyers: simulated UPI/NEFT/Card sandbox top-ups, low-balance warnings, auction settlements, digital receipts, and refund simulation.

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Radix UI (`shadcn/ui` primitives), Lucide React, React Router v7, Recharts, Leaflet / OpenStreetMap
- **Backend & Database:** Supabase (PostgreSQL, Auth, Realtime, Storage, Edge Functions), Vercel Serverless Functions (`/api/ai/*`), Vite Dev AI Middleware (`server/aiEngine.ts`)
- **AI & Voice:** Google Gemini API (`gemini-2.5-flash` server-side) with clean offline/demo fallback, Browser Web Speech API + Bhashini ULCA hook

---

## Local Setup Instructions

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (never commit .env.local)
cp .env.example .env.local
# Optional: add GEMINI_API_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, BHASHINI_* keys

# 3. Start development server (Frontend + /api/ai/* middleware)
npm run dev

# 4. Production typecheck and build
npm run build
```

### Demo Accounts (Available on `/login`)
- **Farmer Demo:** Ramesh Gowda (`ramesh.farmer@agriconnect.demo`)
- **Buyer Demo:** Vikram Deshmukh — Sahyadri Agro Exports (`vikram.buyer@agriconnect.demo`)
- **Admin Demo:** Platform Moderator (`admin@agriconnect.demo`)

---

## Architecture & Project Layout

```text
agriconnect-ai/
├── api/ai/                  # Vercel serverless endpoints (copilot, crop-doctor, quality-grade, bhashini)
├── server/aiEngine.ts       # Shared server-side 8-agent AI orchestrator + Gemini vision client + fallback
├── supabase/
│   ├── migrations/          # PostgreSQL schema, atomic bid RPCs, RLS policies
│   ├── functions/           # Supabase Edge Functions (ai-copilot, ai-crop-doctor, ai-quality-grade)
│   └── seed.sql             # Initial demo dataset
├── src/
│   ├── components/          # UI primitives, Portal/Public layouts, Negotiation Copilot, Trust Cards, Equipment
│   ├── data/seedData.ts     # Realistic Indian agricultural demo dataset
│   ├── i18n/languages.ts    # English + 22 Scheduled Indian Languages + EN/KN/HI dictionaries
│   ├── pages/
│   │   ├── public/          # Landing, About, How It Works, Marketplace Preview, Languages, Login, Register
│   │   ├── farmer/          # 19 farmer pages (Dashboard, Bidding, Crop Doctor, Copilot, Market Finder, etc.)
│   │   ├── buyer/           # 14 buyer pages (Trading Terminal, Prepaid Wallet, AI Bid Assistant, Logistics, etc.)
│   │   └── admin/           # 10 admin governance pages (Users, Listings, Bids, Audit, Equipment, Offers)
│   ├── services/aiClient.ts # Frontend client calling /api/ai/*
│   └── store/AppContext.tsx # Persistent state + BroadcastChannel cross-tab sync + Supabase hook
└── vercel.json              # SPA routing & API config
```

---

## API Endpoints

- `POST /api/ai/copilot` — Routes query through the 8-agent orchestrator with user context.
- `POST /api/ai/crop-doctor` — Analyzes uploaded crop/leaf image (`imageBase64`) and returns structured assessment + safety guidance.
- `POST /api/ai/quality-grade` — Evaluates produce appearance into a provisional Grade A/B/C estimate.
- `GET /api/ai/bhashini` — Reports Bhashini ULCA configuration status and supported scheduled languages.

---

## Dataset Sources & Attribution

- **Agmarknet / data.gov.in / eNAM:** Reference mandi price structures in `src/data/seedData.ts` are realistic **Sample Agmarknet Reference** benchmarks clearly labelled in the UI whenever live external market APIs are not connected.
- **Bhashini (MeitY) & AI4Bharat:** Referenced for 22 scheduled Indian language speech/translation integration hooks (`BHASHINI_USER_ID`, `BHASHINI_API_KEY`, `BHASHINI_PIPELINE_ID`).
- **OpenStreetMap & Leaflet:** Map tiles and interactive mandi markers in Smart Market Finder.
