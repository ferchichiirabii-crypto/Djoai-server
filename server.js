import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const port = process.env.PORT || 3000;
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/ask", async (req, res) => {
  try {
    const question = String(req.body?.question || "").trim();
    const history = String(req.body?.history || "").trim();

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
جاوب باللهجة التونسية الطبيعية، موش بالفصحى.
استعمل تاريخ المحادثة باش تفهم السياق.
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
          ]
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
      "ما لقيتش جواب توا.";

    res.json({ answer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`DjoIA server listening on ${port}`);
});
