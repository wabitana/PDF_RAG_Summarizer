import express from "express";
import multer from "multer";
import fs from "fs";
import { createRequire } from "module";
import { splitText } from "./chunker.js";
import { summarizeQuery } from "./rag.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(express.static("public"));
app.use(express.json());

// Upload PDF
app.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);

    const chunks = splitText(data.text, 800, 100);
    req.app.locals.chunks = chunks;

    console.log(`📄 Uploaded: ${req.file.originalname}`);
    res.json({ message: "PDF uploaded", chunks: chunks.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "PDF parsing failed" });
  }
});

// Summarize
app.post("/summarize", async (req, res) => {
  try {
    const chunks = req.app.locals.chunks || [];
    if (!chunks.length) {
      return res.status(400).json({ error: "No PDF uploaded" });
    }

    const summary = await summarizeQuery(chunks);
    res.json({ summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Summarization failed" });
  }
});

app.listen(3000, () =>
  console.log("✅ Server running at http://localhost:3000")
);
