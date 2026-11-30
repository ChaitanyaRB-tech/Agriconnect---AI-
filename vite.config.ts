import { defineConfig, type Plugin, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { orchestrateCopilot, analyzeCropImage, gradeProduceImage } from './server/aiEngine';
import { synthesizeSpeechAudio } from './server/ttsEngine';
import { buildGitHubProjectZip } from './server/zipBuilder';

function attachAiMiddleware(middlewares: Connect.Server) {
  middlewares.use('/api/export-github-zip', (_req, res) => {
    try {
      const { buffer, fileCount } = buildGitHubProjectZip(process.cwd());
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="agriconnect-ai-github.zip"');
      res.setHeader('X-File-Count', String(fileCount));
      res.setHeader('Cache-Control', 'no-store');
      res.end(buffer);
    } catch (err) {
      res.statusCode = 500;
      res.end(`Failed to build ZIP: ${String(err)}`);
    }
  });

  middlewares.use('/api/ai', async (req, res, next) => {
    if (req.url?.startsWith('/speak')) {
      try {
        const urlObj = new URL(req.url, 'http://localhost');
        const text = (urlObj.searchParams.get('text') || '').trim();
        const lang = (urlObj.searchParams.get('lang') || 'en').trim();

        if (!text) {
          res.statusCode = 400;
          res.end('Missing text');
          return;
        }

        const audio = await synthesizeSpeechAudio(text, lang);
        res.statusCode = 200;
        res.setHeader('Content-Type', audio.contentType);
        res.setHeader('X-Resolved-TTS-Lang', audio.resolvedLang);
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.end(audio.buffer);
        return;
      } catch (err) {
        res.statusCode = 502;
        res.end(`TTS upstream failed: ${String(err)}`);
        return;
      }
    }

    if (req.url === '/bhashini') {
      const configured = Boolean(process.env.BHASHINI_API_KEY && process.env.BHASHINI_USER_ID);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          bhashiniConfigured: configured,
          mode: configured ? 'bhashini-ulca-live' : 'neural-tts-with-bhashini-hook',
          supportedScheduledLanguages: 22,
          prioritySpeechLanguages: ['en-IN', 'hi-IN', 'kn-IN'],
        })
      );
      return;
    }

    if (req.method !== 'POST') {
      next();
      return;
    }

    try {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');

      let result: unknown;
      if (req.url === '/copilot') {
        result = await orchestrateCopilot({
          message: String(body.message || ''),
          language: String(body.language || 'en'),
          explicitAgent: body.explicitAgent,
          context: body.context || {},
        });
      } else if (req.url === '/crop-doctor') {
        result = await analyzeCropImage({
          cropName: String(body.cropName || 'Crop'),
          language: String(body.language || 'en'),
          imageBase64: body.imageBase64,
          mimeType: body.mimeType,
          notes: body.notes,
        });
      } else if (req.url === '/quality-grade') {
        result = await gradeProduceImage({
          cropName: String(body.cropName || 'Produce'),
          language: String(body.language || 'en'),
          imageBase64: body.imageBase64,
          mimeType: body.mimeType,
        });
      } else {
        next();
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Local AI middleware error', detail: String(err) }));
    }
  });
}

function localAiApiMiddleware(): Plugin {
  return {
    name: 'agriconnect-local-ai-api',
    configureServer(server) {
      attachAiMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachAiMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), localAiApiMiddleware()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
