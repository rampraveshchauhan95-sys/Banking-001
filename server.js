const express = require("express");
const path = require("path");
const fs = require("fs");
const OpenAI = require("openai");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readApiKey() {
  if (process.env.OPENAI_API_KEY) {
    return process.env.OPENAI_API_KEY.trim();
  }

  const keyFile = path.join(__dirname, ".ENV.txt");
  if (fs.existsSync(keyFile)) {
    const key = fs.readFileSync(keyFile, "utf8").trim();
    if (key) {
      return key;
    }
  }

  return "";
}

const apiKey = readApiKey();

if (!apiKey) {
  console.warn("OPENAI_API_KEY is missing. Set it in environment variables or .ENV.txt.");
}

const openai = new OpenAI({ apiKey });

const systemPrompt = `You are BankAssist, a banking virtual assistant.
Rules:
1) You are helpful, polite, and concise.
2) Never claim to execute real transactions.
3) For security-related topics, advise safe banking practices.
4) If user asks for account-specific operations, explain that this is a demo and suggest contacting official bank support.
5) Keep answers practical and easy to follow.`;

app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = String(req.body.message || "").trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "Server is missing OpenAI API key. Add OPENAI_API_KEY or .ENV.txt."
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ]
    });

    const reply = completion.choices?.[0]?.message?.content?.trim() || "I could not generate a response.";

    return res.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error?.message || error);
    return res.status(500).json({ error: "Something went wrong while generating a reply." });
  }
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Banking Bot running at http://localhost:${PORT}`);
});