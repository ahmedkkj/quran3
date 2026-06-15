import express from "express";
import path from "path";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import { parse } from "dotenv";

const app = express();
const PORT = 3000;

// Set up multer for file uploads
const upload = multer({ dest: "uploads/" });

// API routes FIRST
app.use(express.json());

app.post("/api/analyze-recitation", upload.single("media"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No media file provided." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Upload the file to Gemini via File API using the client.
    let uploadedFile = await ai.files.upload({
      file: req.file.path,
    });
    
    // Wait for the file to be processed
    while (uploadedFile.state === 'PROCESSING') {
      await new Promise(resolve => setTimeout(resolve, 3000));
      uploadedFile = await ai.files.get({ name: uploadedFile.name });
    }
    
    if (uploadedFile.state === 'FAILED') {
      throw new Error('File processing failed.');
    }

    const prompt = `This is a clip of someone reciting the Quran. 
Listen to it carefully and output:
1. The exact name of the Surah (Chapter).
2. The exact Ayah (Verse) number(s) being recited.
3. The Arabic text of those verses.
4. A rough timestamp mapping array to help overlay the text on video (word by word or verse by verse if possible, just make up sensible timestamps proportional to the length).
Provide the response strictly in JSON format with the following structure:
{
  "surah": "Name",
  "ayahRange": "1-3",
  "verses": [
    { "text": "Arabic text here", "startTime": 0, "endTime": 5 }
  ]
}
Return only the json object and no markdown blocks.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [
            { fileData: { fileUri: uploadedFile.uri, mimeType: uploadedFile.mimeType } },
            { text: prompt }
        ] }
      ]
    });
    
    // Clean up local file
    try {
      fs.unlinkSync(req.file.path);
    } catch(e) {}
    
    let aiText = response.text || "{}";
    aiText = aiText.replace(/```json/g, '').replace(/```/g, '').trim();
    const result = JSON.parse(aiText);

    res.json(result);
  } catch (error: any) {
    console.error("AI Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
