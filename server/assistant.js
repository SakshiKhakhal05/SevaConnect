import pool from "./db.js";

const recent = new Map(); // question times for each visitor

function tooMany(ip) {
  const now = Date.now();
  const times = (recent.get(ip) || []).filter((t) => now - t < 60000);
  times.push(now);
  recent.set(ip, times);
  return times.length > 10;
}

export default async function assistant(req, res) {
  let question = String(req.body?.question || "").trim();
  if (!question || question.length > 300) {
    return res.status(400).json({ error: "Ask a question under 300 characters" });
  }
  if (tooMany(req.ip)) {
    return res.status(429).json({ error: "Too many questions. Wait a minute." });
  }

  // Hide Aadhaar and PAN numbers before anything leaves the server
  question = question
    .replace(/\d{4}[\s-]?\d{4}[\s-]?\d{4}/g, "[number removed]")
    .replace(/[A-Za-z]{5}\d{4}[A-Za-z]/g, "[number removed]");

  try {
    const { rows } = await pool.query(
      `SELECT s.name, s.name_hi, s.description, s.fee, s.source_url,
              d.name AS document, d.why, d.how_to_get
       FROM services s
       LEFT JOIN required_documents d ON d.service_id = s.id
              WHERE s.is_active
       ORDER BY s.id, d.id`
    );

    const rules = `You are Seva Assistant for a digital service centre.
Use ONLY the DATA below for documents, fees and services.
If the answer is not in the DATA, say you are not sure and suggest asking the centre (10 AM to 7 PM) or the official website.
Never invent fees, rules or time limits. Never ask for Aadhaar, PAN or other personal numbers.
You may explain what a certificate means in simple words.
If a document was rejected, advise asking the centre for the exact reason before reapplying.
Reply in the language of the question (Hindi, Hinglish or English), in under 100 words, without markdown.
The fee is the centre's assistance fee. A null fee means it is not listed.
DATA: ${JSON.stringify(rows)}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`;
    const reply = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: rules }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
      }),
      signal: AbortSignal.timeout(30000),
    });

    const data = await reply.json();
    if (!reply.ok) throw new Error(data.error?.message || "AI request failed");

    const answer = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
    if (!answer) throw new Error("Empty answer");
    res.json({ answer });
  } catch (error) {
    console.error("Assistant:", error.message);
    res.status(500).json({ error: "Assistant is not available right now" });
  }
}