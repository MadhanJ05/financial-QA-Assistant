import { Chunk, Document } from "../types";

/**
 * Generates an embedding vector for the given text.
 * This is a placeholder implementation - replace with your actual embedding service
 * (e.g., Gemini API, OpenAI, or local model)
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  // TODO: Replace with actual embedding generation
  // Example: call to Gemini API or other embedding service
  
  // Placeholder: return a random vector of length 768
  // In production, this should call your embedding model
  const embedding = Array(768).fill(0).map(() => Math.random());
  return embedding;
}

/**
 * Advanced chunking strategy: splits by paragraphs and uses a sliding window
 * to preserve semantic context between financial data points.
 */
export function createChunks(doc: Document, size: number = 1000, overlap: number = 200): Chunk[] {
  const chunks: Chunk[] = [];
  const text = doc.content;
  
  // Pre-processing: split by paragraphs to avoid breaking tables mid-way
  const paragraphs = text.split(/\n\s*\n/);
  let currentChunkText = "";
  let chunkIndex = 0;

  for (const para of paragraphs) {
    if ((currentChunkText.length + para.length) > size && currentChunkText.length > 0) {
      chunks.push({
        id: `${doc.id}-chunk-${chunkIndex}`,
        text: currentChunkText.trim(),
        metadata: {
          source: doc.name,
        }
      });
      
      // Implement overlap by keeping the end of the previous chunk
      const overlapText = currentChunkText.slice(-overlap);
      currentChunkText = overlapText + para + "\n\n";
      chunkIndex++;
    } else {
      currentChunkText += para + "\n\n";
    }
  }

  // Push remaining text
  if (currentChunkText.trim()) {
    chunks.push({
      id: `${doc.id}-chunk-${chunkIndex}`,
      text: currentChunkText.trim(),
      metadata: {
        source: doc.name,
      }
    });
  }

  return chunks;
}

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0, mA = 0, mB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    mA += vecA[i] * vecA[i];
    mB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(mA) * Math.sqrt(mB) || 1);
}

export async function searchChunks(
  query: string,
  allChunks: Chunk[],
  topK: number = 5
): Promise<Chunk[]> {
  const queryEmbedding = await generateEmbedding(query);
  
  // Scoring logic optimized for financial context
  const scoredChunks = await Promise.all(
    allChunks.map(async (chunk) => {
      if (!chunk.embedding) {
        chunk.embedding = await generateEmbedding(chunk.text);
      }
      const score = cosineSimilarity(queryEmbedding, chunk.embedding!);
      return {
        ...chunk,
        metadata: { ...chunk.metadata, score }
      };
    })
  );

  return scoredChunks
    .sort((a, b) => (b.metadata.score || 0) - (a.metadata.score || 0))
    .slice(0, topK);
}
