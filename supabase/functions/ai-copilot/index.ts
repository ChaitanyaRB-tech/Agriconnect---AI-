// Supabase Edge Function: ai-copilot
// Deploy: supabase functions deploy ai-copilot
// Secrets: supabase secrets set GEMINI_API_KEY=...
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader ?? '' } },
    });

    const { data: authData } = await supabase.auth.getUser();
    const { message, language = 'en', explicitAgent, context } = await req.json();

    if (!message || typeof message !== 'string') {
      return new Response(JSON.stringify({ error: 'message is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch live DB context if user is authenticated via Supabase
    let dbContext = context ?? {};
    if (authData?.user) {
      const uid = authData.user.id;
      const [{ data: profile }, { data: listings }, { data: bids }] = await Promise.all([
        supabase.from('profiles').select('full_name, role, location, reward_points').eq('id', uid).maybeSingle(),
        supabase.from('crop_listings').select('id, crop_name, quantity_quintals, min_acceptable_price, highest_bid, bid_count, status, quality_grade').eq('farmer_id', uid).limit(10),
        supabase.from('bids').select('price_per_quintal, total_amount, delivery_terms, status').limit(10),
      ]);
      dbContext = {
        ...dbContext,
        userName: profile?.full_name ?? dbContext.userName,
        role: profile?.role ?? dbContext.role,
        location: profile?.location ?? dbContext.location,
        rewardPoints: profile?.reward_points ?? dbContext.rewardPoints,
        listings: listings?.length ? listings : dbContext.listings,
        activeBids: bids?.length ? bids : dbContext.activeBids,
      };
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (apiKey) {
      const model = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash';
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `You are AgriConnect AI Copilot (agent=${explicitAgent || 'auto'}). Language=${language}. Never fabricate live prices. Use this real platform context:\n${JSON.stringify(dbContext)}\n\nUser question: ${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );

      if (geminiRes.ok) {
        const gData = await geminiRes.json();
        const reply = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return new Response(
            JSON.stringify({ agent: explicitAgent || 'marketplace_support', agentLabel: 'Agri AI Copilot', reply, provider: 'supabase-edge-gemini' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }
    }

    return new Response(
      JSON.stringify({
        agent: explicitAgent || 'marketplace_support',
        agentLabel: 'Agri AI Copilot (DB Grounded)',
        reply: `Grounded response for ${dbContext.userName || 'user'}: You have ${(dbContext.listings || []).length} active crop listings and ${dbContext.rewardPoints ?? 0} loyalty points.`,
        provider: 'supabase-edge-fallback',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
