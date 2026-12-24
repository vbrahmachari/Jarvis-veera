# JARVIS Android PWA

An Android-friendly installable web app with a voice-input interface, spoken replies, and a Node/Express backend. It can be deployed as a Render Web Service.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`
3. Run `npm start`
4. Open `http://localhost:3000`

Voice recognition requires a supported browser and microphone permission. On Android, use Chrome and grant microphone access. Speech recognition support varies by browser.

## Deploy to Render

1. Push this folder to a GitHub repository.
2. In Render choose **New → Web Service** and connect the repository.
3. Use build command `npm install` and start command `npm start`.
4. Optional: add `OPENAI_API_KEY` as a secret environment variable to enable live AI replies. Optionally set `OPENAI_MODEL`.
5. Deploy, open the HTTPS URL in Android Chrome, then use Chrome's menu → **Add to Home screen** / **Install app**.

Never put an API key in `public/app.js` or any browser-side file. API usage may incur separate charges. Without the key, the app runs in demo mode.

## Current limitations

- Voice input uses browser speech recognition; it is not a continuous wake-word listener.
- Android app launching is limited to links/intents supported by the browser and Android.
- The first version does not control phone settings, read notifications, send messages, or run invisibly in the background.
