import { describe, it, expect, vi, beforeEach } from 'vitest';
import { onRequestPost } from '../../functions/api/vectorSearch';

describe('functions/api/vectorSearch.ts edge function', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 400 Bad Request when question or documentId is missing', async () => {
    const request = new Request('http://localhost/api/vectorSearch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'hello' }),
    });

    const response = await onRequestPost({
      request,
      env: {},
    });

    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Bad Request');
  });

  it('returns empty vectorChunks array when no vector db env bindings are configured', async () => {
    const request = new Request('http://localhost/api/vectorSearch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'what is this document about?', documentId: 'handbook' }),
    });

    const response = await onRequestPost({
      request,
      env: {},
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.vectorChunks).toEqual([]);
  });

  it('queries Vectorize binding when env.VECTORIZE_INDEX and env.AI are present', async () => {
    const mockVectorizeIndex = {
      query: vi.fn().mockResolvedValue({
        matches: [
          {
            id: 'chunk-handbook-1.1-1',
            score: 0.95,
            metadata: {
              documentId: 'handbook',
              sectionId: '1.1',
              sectionTitle: 'Welcome & Overview',
              text: 'Welcome to TechCorp employee handbook.',
            },
          },
        ],
      }),
    };

    const mockAi = {
      run: vi.fn().mockResolvedValue({
        data: [[0.1, 0.2, 0.3]],
      }),
    };

    const request = new Request('http://localhost/api/vectorSearch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'what is this document about?', documentId: 'handbook' }),
    });

    const response = await onRequestPost({
      request,
      env: {
        VECTORIZE_INDEX: mockVectorizeIndex,
        AI: mockAi,
      },
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.vectorChunks.length).toBe(1);
    expect(body.vectorChunks[0].chunkId).toBe('chunk-handbook-1.1-1');
    expect(body.vectorChunks[0].score).toBe(0.95);
    expect(mockAi.run).toHaveBeenCalledWith('@cf/baai/bge-small-en-v1.5', { text: ['what is this document about?'] });
  });

  it('uses custom EMBEDDING_MODEL_NAME when specified in env', async () => {
    const mockVectorizeIndex = {
      query: vi.fn().mockResolvedValue({ matches: [] }),
    };
    const mockAi = {
      run: vi.fn().mockResolvedValue({ data: [[0.1]] }),
    };

    const request = new Request('http://localhost/api/vectorSearch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'test custom model', documentId: 'handbook' }),
    });

    await onRequestPost({
      request,
      env: {
        VECTORIZE_INDEX: mockVectorizeIndex,
        AI: mockAi,
        EMBEDDING_MODEL_NAME: '@cf/baai/bge-base-en-v1.5',
      },
    });

    expect(mockAi.run).toHaveBeenCalledWith('@cf/baai/bge-base-en-v1.5', { text: ['test custom model'] });
  });
});
