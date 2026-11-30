import type { IncomingMessage, ServerResponse } from 'node:http';
import { synthesizeSpeechAudio } from '../../server/ttsEngine';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const urlObj = new URL(req.url || '', `http://${req.headers.host || 'localhost'}`);
    const text = (urlObj.searchParams.get('text') || '').trim();
    const lang = (urlObj.searchParams.get('lang') || 'en').trim();

    if (!text) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Text parameter is required' }));
      return;
    }

    const result = await synthesizeSpeechAudio(text, lang);
    res.statusCode = 200;
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('X-Resolved-TTS-Lang', result.resolvedLang);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.end(result.buffer);
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'TTS upstream error', detail: String(err) }));
  }
}
