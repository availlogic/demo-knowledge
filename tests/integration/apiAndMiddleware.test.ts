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

  it('ITC-MW-01: Middleware blocks request when active sliding window timestamp count >= RATE_LIMIT_MAX', async () => {
    const now = 1700000000000;
    vi.spyOn(Date, 'now').mockReturnValue(now);

    // 10 active timestamps within the last 1 hour (3600000 ms)
    const activeTimestamps = Array.from({ length: 10 }, (_, i) => now - (i + 1) * 100000);
    // 1 expired timestamp older than 1 hour ago
    const expiredTimestamp = now - 3600001;
    const initialKvTimestamps = [...activeTimestamps, expiredTimestamp];

    const mockKv = {
      get: vi.fn().mockResolvedValue(JSON.stringify(initialKvTimestamps)),
      put: vi.fn(),
    };

    const mockNext = vi.fn().mockResolvedValue(new Response('OK'));
    const request = new Request('http://localhost/api/ask', {
      headers: { 'CF-Connecting-IP': '198.51.100.42' },
    });

    const response = await middleware({
      request,
      env: { RATE_LIMIT_KV: mockKv as any, RATE_LIMIT_MAX: '10' },
      next: mockNext,
    });

    expect(mockKv.get).toHaveBeenCalledWith('rate:198.51.100.42');
    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBeDefined();
    // mockKv.put must NOT be called when request is rate-limited
    expect(mockKv.put).not.toHaveBeenCalled();
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('ITC-MW-03: Middleware allows request and records timestamp when sliding window count < RATE_LIMIT_MAX', async () => {
    const now = 1700000000000;
    vi.spyOn(Date, 'now').mockReturnValue(now);

    const oldTimestamp = now - 500000; // valid within 1 hr
    const expiredTimestamp = now - 4000000; // expired
    const initialKvTimestamps = [oldTimestamp, expiredTimestamp];

    const mockKv = {
      get: vi.fn().mockResolvedValue(JSON.stringify(initialKvTimestamps)),
      put: vi.fn().mockResolvedValue(undefined),
    };

    const mockNext = vi.fn().mockResolvedValue(new Response('OK', { status: 200 }));
    const request = new Request('http://localhost/api/ask', {
      headers: { 'CF-Connecting-IP': '198.51.100.42' },
    });

    const response = await middleware({
      request,
      env: { RATE_LIMIT_KV: mockKv as any, RATE_LIMIT_MAX: '10' },
      next: mockNext,
    });

    expect(mockKv.get).toHaveBeenCalledWith('rate:198.51.100.42');
    // Key put call must contain updated timestamp list (expired filtered out, current appended) and expirationTtl 3600
    expect(mockKv.put).toHaveBeenCalledWith(
      'rate:198.51.100.42',
      JSON.stringify([oldTimestamp, now]),
      { expirationTtl: 3600 }
    );
    expect(mockNext).toHaveBeenCalled();
    expect(response.status).toBe(200);
  });

  it('ITC-MW-04: Middleware fails open and proceeds when KV operations throw an error', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const mockKv = {
      get: vi.fn().mockRejectedValue(new Error('KV Service Unavailable')),
      put: vi.fn(),
    };

    const mockNext = vi.fn().mockResolvedValue(new Response('OK', { status: 200 }));
    const request = new Request('http://localhost/api/ask', {
      headers: { 'CF-Connecting-IP': '198.51.100.42' },
    });

    const response = await middleware({
      request,
      env: { RATE_LIMIT_KV: mockKv as any, RATE_LIMIT_MAX: '10' },
      next: mockNext,
    });

    expect(mockNext).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(consoleSpy).toHaveBeenCalledWith(
      'Rate limit KV operation failed, failing open:',
      expect.any(Error)
    );
  });
});
