import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sendAskQuery, RateLimitError } from '../../src/utils/api';
import { onRequest as middleware } from '../../functions/api/_middleware';

describe('API & Middleware Integration Contracts', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('ITC-API-01: sendAskQuery handles 200 OK response cleanly', async () => {
    const mockResponsePayload = {
      answer: 'According to [Section 3.2], employees get 25 days of leave.',
      citedSections: ['3.2'],
      retrievedChunks: [],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockResponsePayload,
    } as Response);

    const res = await sendAskQuery({
      question: 'How many days of leave?',
      documentId: 'handbook',
      relevantChunks: [],
    });

    expect(res.answer).toContain('[Section 3.2]');
    expect(res.citedSections).toEqual(['3.2']);
  });

  it('ITC-MW-02: sendAskQuery throws RateLimitError on 429 response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({
        error: 'Too Many Requests',
        message: 'You have reached the demo limit (20 requests/hour).',
        retryAfterSeconds: 3600,
      }),
    } as Response);

    await expect(
      sendAskQuery({
        question: 'Query exceeding rate limit',
        documentId: 'handbook',
        relevantChunks: [],
      })
    ).rejects.toThrow(RateLimitError);
  });

  it('ITC-MW-01: Middleware blocks request when KV count >= 20', async () => {
    const mockKv = {
      get: vi.fn().mockResolvedValue({ count: 20, firstRequest: Date.now(), lastRequest: Date.now() }),
      put: vi.fn(),
    };

    const mockNext = vi.fn().mockResolvedValue(new Response('OK'));
    const request = new Request('http://localhost/api/ask', {
      headers: { 'CF-Connecting-IP': '198.51.100.42' },
    });

    const response = await middleware({
      request,
      env: { RATE_LIMIT_KV: mockKv as any, RATE_LIMIT_MAX: '20' },
      next: mockNext,
    });

    expect(response.status).toBe(429);
    expect(mockNext).not.toHaveBeenCalled();
  });
});
