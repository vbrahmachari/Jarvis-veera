import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '.')));

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const aiConfigured = OPENAI_API_KEY.length > 0;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', aiConfigured });
});

app.post('/api/chat', async (req, res) => {
  const { message, language = 'en' } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (!aiConfigured) {
    const langResponses = {
      en: `Demo mode: I received your message "${message}". Set OPENAI_API_KEY for full AI responses.`,
      te: `డెమో మోడ్: మీ సందేశం "${message}" అందుబాటులో ఉంది. పూర్తి AI ప్రతిచర్యల కోసం OPENAI_API_KEYని సెట్ చేయండి.`,
      hi: `डेमो मोड: आपका संदेश "${message}" प्राप्त हुआ। पूर्ण AI प्रतिक्रियाओं के लिए OPENAI_API_KEY सेट करें।`
    };
    return res.json({
      reply: langResponses[language] || langResponses.en,
      demo: true,
      language
    });
  }

  try {
    const langMap = { en: 'English', te: 'Telugu', hi: 'Hindi' };
    const langName = langMap[language] || 'English';

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: `You are Jarvis, a helpful AI assistant. Respond in ${langName}.` },
          { role: 'user', content: message }
        ],
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
    res.json({ reply, demo: false, language });
  } catch (error) {
    console.error('Chat error:', error.message);
    res.status(500).json({
      reply: `Sorry, I encountered an error: ${error.message}`,
      demo: false,
      language
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Jarvis server running on port ${PORT}`);
});
