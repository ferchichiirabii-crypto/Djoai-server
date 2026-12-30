import { buildPrompt } from "../prompt.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const question = String(req.body?.question || "").trim();
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  if (!question) return res.status(400).json({ error: "question is required" });
  if (!apiKey) return res.status(503).json({ error: "GEMINI_API_KEY is not configured" });

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildPrompt(question, String(req.body?.history || "").slice(-1800).trim()) }] }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.6 }
        })
      }
    );
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data?.error?.message || "Gemini request failed" });
    return res.json({ answer: data?.candidates?.[0]?.content?.parts?.[0]?.text || "ما لقيتش جواب توا." });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
