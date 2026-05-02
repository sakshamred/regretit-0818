import { Hono } from 'hono';
import { cors } from 'hono/cors';
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from '../web/lib/prompts';

type Bindings = {
  ANTHROPIC_API_KEY: string;
  DB: D1Database;
  BUCKET: R2Bucket;
};

const app = new Hono<{ Bindings: Bindings }>().basePath('api');

app.use(cors({ origin: '*' }));

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

app.post('/review', async (c) => {
  const body = await c.req.json<{ code: string; language?: string }>();

  if (!body.code || body.code.trim().length === 0) {
    return c.json({ error: 'No code provided' }, 400);
  }

  if (body.code.length > 10000) {
    return c.json({ error: 'Code too long. Max 10,000 characters.' }, 413);
  }

  const language = body.language || 'code';

  try {
    const client = new Anthropic({
      apiKey: c.env.ANTHROPIC_API_KEY,
    });

    const stream = await client.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      temperature: 0.3,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Review this ${language}:\n\n${body.code}`,
        },
      ],
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: 'Stream error' })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (err: any) {
    console.error('Review API error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

export default app;
