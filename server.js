const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = String(process.env.GEMINI_API_KEY || "").trim();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/", (_req, res) => res.json({ app: "YEADUL AI API", status: "online" }));

app.get("/api/models", async (_req, res) => {
  try {
    if (!GEMINI_API_KEY) return res.status(503).json({ error: "Render Environment Variables-এ GEMINI_API_KEY সেট করা হয়নি।" });
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(GEMINI_API_KEY)}`);
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "মডেল লোড করা যায়নি।" });
    const models = (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map(m => m.name.replace(/^models\//, ""));
    res.json({ models });
  } catch (err) {
    res.status(500).json({ error: "মডেল লোডে সমস্যা: " + err.message });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!GEMINI_API_KEY) return res.status(503).json({ error: "সার্ভারে GEMINI_API_KEY সেট করা হয়নি।" });
    const { model, message, history = [], language = "auto" } = req.body || {};
    if (!message || typeof message !== "string") return res.status(400).json({ error: "প্রশ্ন লিখুন।" });
    const safeModel = String(model || "gemini-2.5-flash").replace(/^models\//, "");
    const langInstruction = language === "bn" ? "সবসময় সহজ বাংলায় উত্তর দাও।" :
      language === "en" ? "Always answer in clear English." :
      "প্রশ্নের ভাষা অনুযায়ী উত্তর দাও। বাংলা প্রশ্ন হলে সহজ বাংলায় উত্তর দাও।";
    const contents = [];
    for (const item of Array.isArray(history) ? history.slice(-20) : []) {
      if (!item || !["user", "model"].includes(item.role) || typeof item.text !== "string") continue;
      contents.push({ role: item.role, parts: [{ text: item.text.slice(0, 12000) }] });
    }
    contents.push({ role: "user", parts: [{ text: `${langInstruction}\n\n${message.slice(0, 12000)}` }] });
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(safeModel)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents, generationConfig: { temperature: 0.7, maxOutputTokens: 4096 } })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "Gemini API অনুরোধ ব্যর্থ হয়েছে।" });
    const reply = (data.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "AI কোনো লেখা উত্তর দেয়নি।" });
    res.json({ reply, model: safeModel });
  } catch (err) {
    res.status(500).json({ error: "সার্ভার সমস্যা: " + err.message });
  }
});

app.listen(PORT, () => console.log(`YEADUL AI server running on port ${PORT}`));
