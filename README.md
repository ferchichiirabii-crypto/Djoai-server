# DjoIA server

Set `GEMINI_API_KEY`, then run:

```bash
npm install
npm start
```

Endpoints: `GET /health`, `POST /ask`, `POST /speak`.

`/speak` is intentionally left as a provider hook. The Android app should fall back to native Arabic `TextToSpeech` when it receives HTTP 501.
