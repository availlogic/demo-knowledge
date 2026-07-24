import { describe, it, expect } from 'vitest';
import { availableDocuments, documentsRegistry } from '../../src/data/documents';
import { allChunks } from '../../src/data/chunks';
import { quickQuestionsRegistry } from '../../src/data/quickQuestions';

describe('Dataset Integrity & Referential Rules', () => {
  it('should have registered documents for handbook, it-security, travel-expense, and remote-work', () => {
    expect(documentsRegistry['handbook']).toBeDefined();
    expect(documentsRegistry['it-security']).toBeDefined();
    expect(documentsRegistry['travel-expense']).toBeDefined();
    expect(documentsRegistry['remote-work']).toBeDefined();
    expect(availableDocuments.length).toBeGreaterThanOrEqual(3);
  });

  it('should enforce unique Section.id per document dataset', () => {
    availableDocuments.forEach((doc) => {
      const sectionIds = doc.sections.map((s) => s.id);
      const uniqueIds = new Set(sectionIds);
      expect(uniqueIds.size).toBe(sectionIds.length);
    });
  });

  it('should verify referential integrity: every Chunk.sectionId exists in parent document section catalog', () => {
    allChunks.forEach((chunk) => {
      const parentDoc = documentsRegistry[chunk.documentId];
      expect(parentDoc).toBeDefined();
      const matchingSection = parentDoc.sections.find((s) => s.id === chunk.sectionId);
      expect(matchingSection).toBeDefined();
    });
  });

  it('should enforce word limit on chunk text snippets (<= 500 words)', () => {
    allChunks.forEach((chunk) => {
      const wordCount = chunk.text.split(/\s+/).length;
      expect(wordCount).toBeLessThanOrEqual(500);
    });
  });

  it('should contain valid QuickQuestion arrays for all active document keys', () => {
    ['handbook', 'it-security', 'travel-expense'].forEach((docId) => {
      const questions = quickQuestionsRegistry[docId];
      expect(questions).toBeDefined();
      expect(questions.length).toBeGreaterThan(0);
      questions.forEach((q) => expect(q.documentId).toBe(docId));
    });
  });
});
