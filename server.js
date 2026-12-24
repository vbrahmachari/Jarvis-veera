import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(here, 'public')));

app.get('/api/health', (_req, res) => res.json({ ok: true, assistant: 'JARVIS' }));

app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message ?? '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
  if (!message) return res.status(400).json({ error: 'Please enter a message.' });
  if (message.length > 4000) return res.status(413).json({ error: 'Message is too long.' });

  // Add an API key in Render environment variables to enable live AI replies.
  // The key stays on the server and is never sent to the browser.
  if (!process.env.OPENAI_API_KEY) {
    return res.json({ reply: `I'm online, but my AI brain is not connected yet. Your message was: “${message}”. Add OPENAI_API_KEY in your Render service environment variables to enable AI conversations.` , demo: true });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are JARVIS, a friendly, concise personal AI assistant. Be helpful, explain clearly, and never claim to have performed actions on the phone unless they actually happened.' },
          ...history.filter(x => ['user', 'assistant'].includes(x.role)).map(x => ({ role: x.role, content: String(x.content).slice(0, 4000) })),
          { role: 'user', content: message }
        ]
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || 'AI provider request failed.' });
    res.json({ reply: data.choices?.[0]?.message?.content || 'I could not form a reply.' });
  } catch {
    res.status(502).json({ error: 'Could not reach the AI service. Please try again.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, '0.0.0.0', () => console.log(`JARVIS listening on ${port}`));
