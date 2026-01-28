import dotenv from "dotenv";
dotenv.config();

import { ChatOpenAI } from "@langchain/openai";
import { vectorStore, addChunkVector, getTopK } from "./vectorStore.js";

const llm = new ChatOpenAI({
  temperature: 0.3,
  modelName: process.env.OPENAI_MODEL,
  openAIApiKey: process.env.OPENAI_API_KEY,
  basePath: process.env.OPENAI_BASE_URL
});

// Stable fake embedding (same size always)
async function embedText(text) {
  return text
    .slice(0, 512)
    .padEnd(512, " ")
    .split("")
    .map(c => c.charCodeAt(0) / 1000);
}

export async function summarizeQuery(chunks) {
  // Clear previous vectors
  vectorStore.length = 0;

  // Store vectors
  for (const chunk of chunks) {
    const emb = await embedText(chunk);
    addChunkVector(chunk, emb);
  }

  // Query embedding
  const queryEmb = await embedText("Summarize this PDF");

  // Retrieve top chunks
  const topChunks = getTopK(queryEmb, 3);
  const context = topChunks.join("\n\n");

  // LLM call
  const result = await llm.invoke([
    { role: "system", content: "You are a helpful PDF summarizer." },
    {
      role: "user",
      content: `Summarize the following content clearly:\n\n${context}`
    }
  ]);

  return result.content;
}
