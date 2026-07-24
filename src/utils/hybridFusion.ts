import type { Chunk } from '../types';

export interface FusedChunk extends Chunk {
  source: 'keyword' | 'vector' | 'hybrid';
  rrfScore: number;
}

/**
 * Reciprocal Rank Fusion (RRF) algorithm to combine keyword and vector search results.
 * RRF Score = 1/(k + rank_keyword) + 1/(k + rank_vector)
 *
 * @param keywordChunks Chunks retrieved via keyword match ordered by relevance rank (1-indexed)
 * @param vectorChunks Chunks retrieved via vector similarity search ordered by rank (1-indexed)
 * @param k Constant smoothing parameter (default 60)
 * @param topK Number of top chunks to return (default 5)
 */
export function reciprocalRankFusion(
  keywordChunks: Chunk[],
  vectorChunks: Chunk[],
  k = 60,
  topK = 5
): FusedChunk[] {
  const scoresMap = new Map<
    string,
    {
      chunk: Chunk;
      keywordRank?: number;
      vectorRank?: number;
      rrfScore: number;
    }
  >();

  // Process keyword ranks
  keywordChunks.forEach((chunk, index) => {
    const rank = index + 1;
    const existing = scoresMap.get(chunk.chunkId);
    const keywordScore = 1 / (k + rank);

    if (existing) {
      existing.keywordRank = rank;
      existing.rrfScore += keywordScore;
    } else {
      scoresMap.set(chunk.chunkId, {
        chunk,
        keywordRank: rank,
        rrfScore: keywordScore,
      });
    }
  });

  // Process vector ranks
  vectorChunks.forEach((chunk, index) => {
    const rank = index + 1;
    const existing = scoresMap.get(chunk.chunkId);
    const vectorScore = 1 / (k + rank);

    if (existing) {
      existing.vectorRank = rank;
      existing.rrfScore += vectorScore;
    } else {
      scoresMap.set(chunk.chunkId, {
        chunk,
        vectorRank: rank,
        rrfScore: vectorScore,
      });
    }
  });

  // Determine source type and sort by RRF score descending
  const fused: FusedChunk[] = Array.from(scoresMap.values())
    .map((item) => {
      let source: 'keyword' | 'vector' | 'hybrid';
      if (item.keywordRank !== undefined && item.vectorRank !== undefined) {
        source = 'hybrid';
      } else if (item.keywordRank !== undefined) {
        source = 'keyword';
      } else {
        source = 'vector';
      }

      return {
        ...item.chunk,
        source,
        rrfScore: Number(item.rrfScore.toFixed(6)),
      };
    })
    .sort((a, b) => b.rrfScore - a.rrfScore)
    .slice(0, topK);

  return fused;
}
