
require("dotenv").config();

const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.get("/", (req, res) => {
  res.json({
    name: "Anime Verse Bot",
    status: "Online"
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/generate-post", async (req, res) => {
  try {
    const { animeTitle, sourceNotes, language = "Sinhala" } = req.body;

    if (!animeTitle || !sourceNotes) {
      return res.status(400).json({
        error: "Anime title and source notes are required."
      });
    }

    if (!API_KEY) {
      return res.status(503).json({
        error: "Gemini API key is not configured."
      });
    }

    const prompt = `
You are an anime news and information writer.
Create a WhatsApp Channel post in ${language}.

Anime: ${animeTitle}

Information:
${sourceNotes}

Rules:
- Use only the provided facts.
- Never invent news or release dates.
- Make the post attractive and readable.
- Add relevant hashtags.
`;

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "Gemini API request failed."
      });
    }

    const post = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!post) {
      return res.status(502).json({
        error: "No post generated."
      });
    }

    res.json({ animeTitle, language, post });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Server error."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Anime Verse Bot running on port ${PORT}`);
});
