import type { IncomingMessage, ServerResponse } from 'node:http';

// Server-side Bhashini ULCA integration hook (MeitY Digital India)
// When BHASHINI_API_KEY and BHASHINI_USER_ID are set on the server,
// this endpoint exposes pipeline availability without leaking credentials.
export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const configured = Boolean(process.env.BHASHINI_API_KEY && process.env.BHASHINI_USER_ID);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(
    JSON.stringify({
      bhashiniConfigured: configured,
      mode: configured ? 'bhashini-ulca-live' : 'browser-speech-with-bhashini-hook',
      supportedScheduledLanguages: 22,
      prioritySpeechLanguages: ['en-IN', 'hi-IN', 'kn-IN'],
      note: configured
        ? 'Bhashini ULCA pipeline credentials active on server.'
        : 'Using Browser Web Speech API (en-IN / hi-IN / kn-IN) with graceful fallback; configure BHASHINI_API_KEY on server for full ULCA ASR/TTS.',
    })
  );
}
