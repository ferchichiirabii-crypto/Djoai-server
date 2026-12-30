import express from "express";
import cors from "cors";
import { buildPrompt } from "./prompt.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/speak", (_req, res) => {
  res.status(501).json({ error: "speak is not implemented; use native TTS" });
});

app.post("/ask", async (req, res) => {
  try {
    const question = String(req.body?.question || "").trim();
    const history = String(req.body?.history || "").slice(-1800).trim();

    if (!question) {
      return res.status(400).json({ error: "question is required" });
    }

    if (!apiKey) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is not configured"
      });
    }

    const prompt = `
إنت Djo، مساعد تونسي.
جاوب بالتونسي الدارج الطبيعي، موش بالفصحى.
استعمل كلمات كيف: شنوة، علاش، توّا، نجم، برشة، خاطر، وقت تكون مناسبة.
ما تعاودش تعريف روحك.
جاوب باختصار وبطريقة واضحة.

تاريخ المحادثة:
${history}

السؤال الحالي:
${question}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            maxOutputTokens: 180,
            temperature: 0.6
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "AI request failed"
      });
    }

    const answer =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "ما لقيتش جواب توّا.";

    res.json({ answer });
  } catch (error) {
    console.error("ask failed:", error);
    res.status(500).json({ error: "internal server error" });
  }
});

app.listen(port, () => {
  console.log(`DjoIA server listening on ${port}`);
});
