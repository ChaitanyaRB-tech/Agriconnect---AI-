-- ============================================================================
-- AgriConnect AI — supabase/seed.sql
-- Sample reference market prices, equipment catalog, sponsored offers & weather alerts
-- Clearly tagged with data_source for hackathon transparency.
-- ============================================================================

INSERT INTO public.equipment_products (name, category, brand, price, discount_percent, is_sponsored_offer, sponsor_tag, max_points_redeemable, points_value_inr, stock, description, specs, image_url)
VALUES
  ('KisanPro Battery Knapsack Sprayer 16L', 'equipment', 'KisanPro Agro', 3600, 18, true, 'Company-Sponsored Offer • 18% Off + Extra Points', 400, 1.0, 42, 'Heavy-duty 12V 12Ah lithium-assisted agricultural sprayer with 4 brass nozzles for uniform foliar application.', ARRAY['16L Tank', '12V Lithium Battery', '4 Brass Nozzles', '4-Hour Backup'], '/images/crop-grain.jpg'),
  ('Mahyco Hybrid Paddy Seeds (10 kg Pack)', 'seeds', 'Mahyco Seeds', 1450, 15, true, 'Kharif Direct Farmer Deal', 250, 1.0, 120, 'High-yielding aromatic paddy seed variety with strong bacterial blight tolerance suitable for Karnataka & Maharashtra.', ARRAY['10 kg Sealed Pack', '125-Day Maturity', '90%+ Germination'], '/images/crop-grain.jpg'),
  ('IFFCO Nano Urea Liquid (500 ml)', 'fertilizers', 'IFFCO', 240, 10, false, 'Verified Farmer Discount', 80, 1.0, 300, 'Efficient foliar nitrogen nutrition designed to reduce bulk urea transport and improve crop nitrogen uptake.', ARRAY['500 ml Bottle', 'Foliar Spray', 'High Absorption'], '/images/crop-vegetables.jpg'),
  ('AgriSense Digital Soil pH & Moisture Meter', 'tools', 'AgriSense India', 1290, 22, true, 'Sponsored Precision Agri Deal', 300, 1.0, 65, '3-in-1 soil pH, moisture, and sunlight probe requiring zero batteries for instant field diagnostics.', ARRAY['pH Range 3.5-9.0', 'Moisture Gauge', '20 cm Probe'], '/images/crop-vegetables.jpg'),
  ('Jain Drip Irrigation Starter Kit (0.5 Acre)', 'equipment', 'Jain Irrigation', 8900, 20, true, 'Water-Smart Sponsored Offer', 800, 1.0, 18, 'Complete inline drip lateral kit with venturi injector, screen filter, and 16mm drippers for 0.5 acre horticulture.', ARRAY['0.5 Acre Coverage', '16mm Inline Laterals', 'Screen Filter Included'], '/images/hero-indian-farm.jpg'),
  ('Coromandel Micronutrient Zinc+Boron Mix (5 kg)', 'fertilizers', 'Coromandel', 920, 12, false, 'Farmer Loyalty Eligible', 150, 1.0, 95, 'Balanced chelated zinc and boron soil/foliar supplement for improved flowering and grain filling.', ARRAY['5 kg Pouch', 'Chelated Zn + B', 'All Crops'], '/images/crop-grain.jpg');

INSERT INTO public.market_price_history (crop_name, market_name, district, state, min_price, modal_price, max_price, arrivals_quintals, data_source, recorded_date)
VALUES
  ('Paddy (Sona Masoori)', 'Shivamogga APMC', 'Shivamogga', 'Karnataka', 2750, 2940, 3120, 1420, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '6 days'),
  ('Paddy (Sona Masoori)', 'Shivamogga APMC', 'Shivamogga', 'Karnataka', 2790, 2980, 3150, 1380, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '4 days'),
  ('Paddy (Sona Masoori)', 'Shivamogga APMC', 'Shivamogga', 'Karnataka', 2840, 3050, 3210, 1290, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '2 days'),
  ('Paddy (Sona Masoori)', 'Davangere Mandi', 'Davangere', 'Karnataka', 2820, 3010, 3180, 1850, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '1 day'),
  ('Paddy (Sona Masoori)', 'Bengaluru Yeshwanthpur', 'Bengaluru Urban', 'Karnataka', 2980, 3190, 3380, 940, 'Sample Agmarknet Reference', CURRENT_DATE),
  ('Sharbati Wheat', 'Sehore Mandi', 'Sehore', 'Madhya Pradesh', 2520, 2740, 2960, 2240, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '5 days'),
  ('Sharbati Wheat', 'Sehore Mandi', 'Sehore', 'Madhya Pradesh', 2560, 2790, 3010, 2100, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '2 days'),
  ('Sharbati Wheat', 'Indore APMC', 'Indore', 'Madhya Pradesh', 2610, 2850, 3080, 3150, 'Sample Agmarknet Reference', CURRENT_DATE),
  ('Tomato (Hybrid)', 'Kolar APMC', 'Kolar', 'Karnataka', 1400, 1780, 2150, 3800, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '3 days'),
  ('Tomato (Hybrid)', 'Kolar APMC', 'Kolar', 'Karnataka', 1520, 1920, 2280, 3420, 'Sample Agmarknet Reference', CURRENT_DATE),
  ('Red Onion', 'Lasalgaon APMC', 'Nashik', 'Maharashtra', 1950, 2340, 2680, 4900, 'Sample Agmarknet Reference', CURRENT_DATE - INTERVAL '2 days'),
  ('Red Onion', 'Hubballi APMC', 'Dharwad', 'Karnataka', 2020, 2410, 2750, 2150, 'Sample Agmarknet Reference', CURRENT_DATE);
