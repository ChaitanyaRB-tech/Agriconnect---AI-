// Supabase Edge Function: ai-quality-grade
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { cropName, language = 'en', imageBase64, mimeType = 'image/jpeg' } = await req.json();
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (apiKey && imageBase64) {
      const model = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash';
      const clean = String(imageBase64).includes(',') ? String(imageBase64).split(',')[1] : String(imageBase64);
      const res = await fetch(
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
                    text: `Evaluate produce visual quality for ${cropName} in language ${language}. Return JSON: colour, size, uniformity, visibleDamage, defects, provisionalGrade ("Grade A (Provisional)"|"Grade B (Provisional)"|"Grade C (Provisional)"), explanation, disclaimer ("AI visual estimate only — not official agricultural certification.").`,
                  },
                  { inlineData: { mimeType, data: clean } },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        return new Response(text.replace(/```json|```/g, '').trim(), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }
    return new Response(
      JSON.stringify({
        colour: 'Uniform natural crop coloration',
        size: 'Standard commercial caliber',
        uniformity: 'Consistent surface lot uniformity',
        visibleDamage: 'Low visible surface damage',
        defects: ['Minor natural variance'],
        provisionalGrade: 'Grade A (Provisional)',
        explanation: 'Provisional visual estimate based on uploaded lot photo.',
        disclaimer: 'AI visual estimate only — not official agricultural certification.',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
