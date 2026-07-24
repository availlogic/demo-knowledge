import { describe, it, expect } from 'vitest';
import { retrieveRelevantChunks } from '../../src/utils/chunkRetrieval';

describe('In-Memory Chunk Retrieval Utility', () => {
  it('should retrieve relevant chunks for annual leave query in handbook scope', () => {
    const chunks = retrieveRelevantChunks('annual leave days entitlement', 'handbook');
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].sectionId).toBe('3.1');
    expect(chunks[0].documentId).toBe('handbook');
  });

  it('should enforce document scope isolation (ITC-RET-02)', () => {
    // IT Security query executed under handbook scope should not return IT security chunks
    const chunks = retrieveRelevantChunks('password 14 characters rotation', 'handbook');
    const hasItSecurityChunks = chunks.some((c) => c.documentId === 'it-security');
    expect(hasItSecurityChunks).toBe(false);
  });

  it('should retrieve travel expense chunks when documentId is travel-expense (ITC-RET-01)', () => {
    const chunks = retrieveRelevantChunks('expense limit business lunch', 'travel-expense');
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].documentId).toBe('travel-expense');
  });

  it('should query across ALL documents when documentId is all, null, or undefined', () => {
    const chunks = retrieveRelevantChunks('annual leave and business lunch expense limit', 'all');
    expect(chunks.length).toBeGreaterThan(0);
    const documentIds = new Set(chunks.map((c) => c.documentId));
    expect(documentIds.size).toBeGreaterThan(1);
    expect(documentIds.has('handbook') || documentIds.has('travel-expense')).toBe(true);
  });

  it('should calculate tokenOffsets with start and end position for matched terms', () => {
    const chunks = retrieveRelevantChunks('annual leave days', 'handbook');
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].tokenOffsets).toBeDefined();
    expect(Array.isArray(chunks[0].tokenOffsets)).toBe(true);
    if (chunks[0].tokenOffsets && chunks[0].tokenOffsets.length > 0) {
      const offset = chunks[0].tokenOffsets[0];
      expect(offset).toHaveProperty('term');
      expect(offset).toHaveProperty('start');
      expect(offset).toHaveProperty('end');
      expect(offset.start).toBeLessThan(offset.end);
    }
  });

  it('should handle undefined or missing keywords array gracefully (ITC-ISSUE-01)', () => {
    expect(() => {
      retrieveRelevantChunks('test query with missing keyword properties', 'handbook');
    }).not.toThrow();
  });
});
