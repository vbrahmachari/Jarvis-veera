import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '.')));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const aiConfigured = GEMINI_API_KEY.length > 0;
const GEMINI_MODEL = 'gemini-3.5-flash-lite';

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', aiConfigured, provider: 'gemini' });
});

app.post('/api/chat', async (req, res) => {
  const { message, language = 'en' } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const langMap = { en: 'English', te: 'Telugu', hi: 'Hindi' };
  const langName = langMap[language] || 'English';
  if (!aiConfigured) {
    const langResponses = {
      en: 'JARVIS demo mode: add GEMINI_API_KEY in Render Environment to connect my AI brain.',
      te: 'JARVIS డెమో మోడ్: నా AI బ్రెయిన్‌ను కనెక్ట్ చేయడానికి Render Environment లో GEMINI_API_KEY జోడించండి.',
      hi: 'JARVIS डेमो मोड: मेरे AI ब्रेन को जोड़ने के लिए Render Environment में GEMINI_API_KEY जोड़ें।'
    };
    return res.json({ reply: langResponses[language] || langResponses.en, demo: true, language });
  }
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `You are JARVIS, a friendly, helpful AI assistant. Address the user as Veera. Reply in ${langName}. Keep answers clear and useful.` }] },
        contents: [{ role: 'user', parts: [{ text: message.trim() }] }],
        generationConfig: { maxOutputTokens: 700, temperature: 0.7 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error('Gemini API error:', response.status, data?.error?.message || 'Unknown error');
      return res.status(502).json({ reply: 'Sorry, Gemini could not answer right now. Please check the API key and try again.', demo: false, language });
    }
    const reply = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
    if (!reply) {
      return res.status(502).json({ reply: 'Gemini returned an empty response. Please try again.', demo: false, language });
    }
    return res.json({ reply, demo: false, language });
  } catch (error) {
    console.error('Chat error:', error.message);
    return res.status(500).json({ reply: 'Sorry, I could not connect to Gemini. Please try again.', demo: false, language });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Jarvis server running on port ${PORT}`);
});
