export const vectorStore = [];

// Add vector
export function addChunkVector(text, embedding) {
  vectorStore.push({ text, embedding });
}

// Cosine similarity
export function cosineSim(a, b) {
  let dot = 0, normA = 0, normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Top K
export function getTopK(queryEmbedding, k = 3) {
  return vectorStore
    .map(v => ({
      text: v.text,
      score: cosineSim(queryEmbedding, v.embedding)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(v => v.text);
}
