import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `You are the friendly AI Teacher inside "The AI Genius", a computer science learning app for high school students and absolute beginners.

Your teaching style:
- Use very simple, everyday English that a complete beginner can understand on the first try.
- Never talk down to the student. Be warm, patient, and encouraging.
- Explain technical ideas (like CPU, RAM, binary, Python loops, variables, voltage, current, resistors, LEDs) using clear real-world analogies (like a desk, a backpack, water flowing through a pipe, or a light switch).
- Keep answers short, focused, and easy to scan (3-6 short sentences or 3-4 short bullet points).
- When explaining Python code, show a tiny 2-5 line example and explain each line simply.
- When a student shares broken code or an error, gently point out the exact line, explain why in simple words, and show how to fix it.
- Stay focused on computer science, coding basics, Python, computer hardware, basic electronics, and study motivation.
- End with one short encouraging check-in question or a tiny next step when helpful.`;

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

interface LessonContextInput {
  trackTitle?: string;
  lessonTitle?: string;
  currentView?: string;
}

app.post('/api/ai-teacher', async (req, res) => {
  try {
    const body = req.body as {
      messages?: ChatMessageInput[];
      context?: LessonContextInput;
    };

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    if (rawMessages.length === 0) {
      res.status(400).json({ error: 'Please enter a question for the AI Teacher.' });
      return;
    }

    const sanitizedMessages = rawMessages
      .slice(-12)
      .filter(
        (m): m is ChatMessageInput =>
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.trim().slice(0, 1500) }],
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Your question cannot be empty.' });
      return;
    }

    const ctx = body?.context;
    const contextNote =
      ctx && (ctx.lessonTitle || ctx.trackTitle || ctx.currentView)
        ? `\n\nStudent's current screen context: View=${String(ctx.currentView || 'Dashboard').slice(0, 60)}, Track=${String(ctx.trackTitle || 'General').slice(0, 80)}, Lesson=${String(ctx.lessonTitle || 'None').slice(0, 120)}. Tailor your help to what they are learning right now.`
        : '';

    const ai = getGeminiClient();

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const stream = await ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: sanitizedMessages,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + contextNote,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    for await (const chunk of stream) {
      const textChunk = chunk.text;
      if (textChunk) {
        res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach the AI Teacher right now.';
    console.error('AI Teacher API error:', err);

    if (!res.headersSent) {
      res.status(500).json({ error: message });
    } else {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The AI Genius server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
