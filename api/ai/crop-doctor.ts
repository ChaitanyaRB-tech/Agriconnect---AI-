import type { IncomingMessage, ServerResponse } from 'node:http';
import { analyzeCropImage } from '../../server/aiEngine';

async function readJsonBody(req: IncomingMessage & { body?: unknown }) {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const cropName = String(body.cropName || '').trim();
    if (!cropName) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Crop name is required' }));
      return;
    }

    const result = await analyzeCropImage({
      cropName,
      language: String(body.language || 'en'),
      imageBase64: body.imageBase64 ? String(body.imageBase64) : undefined,
      mimeType: body.mimeType ? String(body.mimeType) : 'image/jpeg',
      notes: body.notes ? String(body.notes) : undefined,
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Crop diagnosis failed', detail: String(err) }));
  }
}
