import type { IncomingMessage, ServerResponse } from 'node:http';
import { orchestrateCopilot } from '../../server/aiEngine';

async function readJsonBody(req: IncomingMessage & { body?: unknown }) {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>;
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse & { status?: (c: number) => unknown; json?: (d: unknown) => void }) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const message = String(body.message || '').trim();
    if (!message) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Message is required' }));
      return;
    }

    const result = await orchestrateCopilot({
      message,
      language: String(body.language || 'en'),
      explicitAgent: body.explicitAgent as never,
      context: (body.context as never) || {},
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'AI orchestration failed', detail: String(err) }));
  }
}
