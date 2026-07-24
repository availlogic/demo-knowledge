import { describe, it, expect } from 'vitest';
import { reciprocalRankFusion } from '../../src/utils/hybridFusion';
import type { Chunk } from '../../src/types';

describe('Reciprocal Rank Fusion (RRF)', () => {
  const dummyChunk1: Chunk = {
    chunkId: 'chunk-1',
    documentId: 'handbook',
    sectionId: '1.1',
    sectionTitle: 'Overview',
    text: 'Company overview details',
    keywords: ['overview'],
  };

  const dummyChunk2: Chunk = {
    chunkId: 'chunk-2',
    documentId: 'handbook',
    sectionId: '1.2',
    sectionTitle: 'Mission',
    text: 'Company mission details',
    keywords: ['mission'],
  };

  const dummyChunk3: Chunk = {
    chunkId: 'chunk-3',
    documentId: 'handbook',
    sectionId: '1.3',
    sectionTitle: 'Values',
    text: 'Company core values',
    keywords: ['values'],
  };

  it('should rank chunks present in both keyword and vector search highest with source "hybrid"', () => {
    const keywordResults = [dummyChunk1, dummyChunk2];
    const vectorResults = [dummyChunk2, dummyChunk3];

    const fused = reciprocalRankFusion(keywordResults, vectorResults, 60, 5);

    expect(fused.length).toBe(3);
    // dummyChunk2 is ranked 2nd in keyword (rank 2) and 1st in vector (rank 1) -> highest RRF score
    expect(fused[0].chunkId).toBe('chunk-2');
    expect(fused[0].source).toBe('hybrid');

    // dummyChunk1 is only in keyword -> source 'keyword'
    // dummyChunk3 is only in vector -> source 'vector'
    const fused1 = fused.find((c) => c.chunkId === 'chunk-1');
    const fused3 = fused.find((c) => c.chunkId === 'chunk-3');

    expect(fused1?.source).toBe('keyword');
    expect(fused3?.source).toBe('vector');
  });

  it('should fallback gracefully when vector search results are empty', () => {
    const keywordResults = [dummyChunk1, dummyChunk2];
    const fused = reciprocalRankFusion(keywordResults, [], 60, 5);

    expect(fused.length).toBe(2);
    expect(fused[0].chunkId).toBe('chunk-1');
    expect(fused[0].source).toBe('keyword');
  });

  it('should handle pure vector search results when keyword search results are empty', () => {
    const vectorResults = [dummyChunk3];
    const fused = reciprocalRankFusion([], vectorResults, 60, 5);

    expect(fused.length).toBe(1);
    expect(fused[0].chunkId).toBe('chunk-3');
    expect(fused[0].source).toBe('vector');
  });

  it('should limit output results to topK', () => {
    const keywordResults = [dummyChunk1, dummyChunk2, dummyChunk3];
    const fused = reciprocalRankFusion(keywordResults, [], 60, 2);

    expect(fused.length).toBe(2);
  });
});
