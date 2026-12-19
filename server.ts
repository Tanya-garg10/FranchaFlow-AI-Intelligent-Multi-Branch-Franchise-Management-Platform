import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyst', async (req, res) => {
    try {
      const { prompt, context, history } = req.body ?? {};
      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Please provide a business question.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'The Gemini API key is not configured yet. Please select or add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const systemInstruction = [
        'You are FranchaFlow AI Analyst, an executive franchise finance and operations analyst.',
        'Answer strictly using the live franchise network data snapshot provided in the user prompt.',
        'Be concise, quantitative, structured with short clear headings or bullet points, and practical for a multi-branch operator.',
        'Always cite exact branch names, figures, percentages, overdue amounts, inventory shortages, and upcoming renewals when relevant.',
        'Never invent metrics that are absent from the snapshot. If a figure is unavailable, state that plainly.',
      ].join(' ');

      const conversationContext = Array.isArray(history) && history.length > 0
        ? history
            .slice(-6)
            .map((m: { role?: string; content?: string }) =>
              `${m.role === 'user' ? 'User' : 'Analyst'}: ${String(m.content ?? '').slice(0, 800)}`
            )
            .join('\n')
        : '';

      const combinedInput = [
        'LIVE FRANCHISE NETWORK SNAPSHOT (JSON):',
        JSON.stringify(context ?? {}, null, 2),
        conversationContext ? `\nRECENT CONVERSATION:\n${conversationContext}` : '',
        `\nUSER QUESTION:\n${prompt.trim()}`,
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: combinedInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          error: 'No analysis text was returned by the model. Please try rephrasing your question.',
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach the AI Analyst service.';
      console.error('[/api/analyst] Error:', message);
      res.status(500).json({
        error: message,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FranchaFlow AI listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
