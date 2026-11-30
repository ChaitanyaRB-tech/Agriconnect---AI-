// Supabase Edge Function: ai-crop-doctor
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { cropName, language = 'en', imageBase64, mimeType = 'image/jpeg', notes = '' } = await req.json();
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
                    text: `Analyze this ${cropName} leaf/crop image in language ${language}. Return JSON with keys cropName, possibleIssue, confidence, uncertaintyNote, visibleSymptoms, recommendedActions, prevention, whenToContactExpert. Never present uncertain visual checks as confirmed diagnoses and never prescribe hazardous pesticides or chemical dosages. Notes: ${notes}`,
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
        const cleaned = text.replace(/```json|```/g, '').trim();
        return new Response(cleaned, { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }
    return new Response(
      JSON.stringify({
        cropName,
        possibleIssue: 'Preliminary Visual Triage (Add GEMINI_API_KEY in Supabase Secrets for Vision AI)',
        confidence: 'Low-Moderate (Unconfirmed visual screening)',
        uncertaintyNote: 'Not a confirmed diagnosis. Consult a local KVK agronomist.',
        visibleSymptoms: ['Requires physical leaf inspection under field light'],
        recommendedActions: ['Isolate severely affected leaves', 'Avoid over-irrigation', 'Contact nearest KVK'],
        prevention: ['Maintain spacing and field sanitation'],
        whenToContactExpert: 'Immediately if symptoms spread across plot within 48-72 hours.',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
