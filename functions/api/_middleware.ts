interface Env {
  RATE_LIMIT_KV?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  };
  RATE_LIMIT_MAX?: string;
}

interface EventContext {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}

export const onRequest = async (context: EventContext): Promise<Response> => {
  const { request, env, next } = context;

  // Only rate limit /api/* routes
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/')) {
    return next();
  }

  // Obtain client IP using Cloudflare header CF-Connecting-IP
  const clientIp = request.headers.get('CF-Connecting-IP') || '127.0.0.1';
  const kvKey = `rate:${clientIp}`;
  const now = Date.now();
  const WINDOW_MS = 60 * 60 * 1000; // 1-hour sliding window log
  const maxLimit = parseInt(env.RATE_LIMIT_MAX || '10', 10);

  // If KV is available in Cloudflare Pages environment
  if (env.RATE_LIMIT_KV) {
    try {
      const raw = await env.RATE_LIMIT_KV.get(kvKey);
      let timestamps: number[] = [];
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            timestamps = parsed;
          }
        } catch {
          timestamps = [];
        }
      }

      /**
       * Core Cleanup Logic:
       * Filter out timestamps older than 1 hour (3600000ms).
       * This in-memory array filter runs on EVERY request to trim expired entries.
       * Note: 'expirationTtl: 3600' on KV is solely an inactive key eviction mechanism
       * and does NOT clean up elements within active arrays. Array filtering is essential.
       */
      timestamps = timestamps.filter((ts) => typeof ts === 'number' && now - ts < WINDOW_MS);

      /**
       * Known Trade-offs:
       * 1. Eventual Consistency: Cloudflare KV propagation delay across edge locations may
       *    briefly allow requests exceeding maxLimit under multi-region traffic.
       * 2. Non-atomic Read-Modify-Write: High-concurrency bursts from the same IP can race
       *    and read identical timestamp arrays before writing back.
       */
      if (timestamps.length >= maxLimit) {
        const oldestTs = timestamps[0] || now;
        const retryAfter = Math.max(1, Math.ceil((WINDOW_MS - (now - oldestTs)) / 1000));

        return new Response(
          JSON.stringify({
            error: 'Too Many Requests',
            message: `You've reached the demo limit (${maxLimit} requests/hour). Visit availlogic.com to discuss building your own knowledge assistant.`,
            retryAfterSeconds: retryAfter,
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': String(retryAfter),
            },
          }
        );
      }

      timestamps.push(now);

      // Write updated timestamp log back to KV with 1-hour TTL for inactive key garbage collection
      await env.RATE_LIMIT_KV.put(kvKey, JSON.stringify(timestamps), {
        expirationTtl: 3600,
      });
    } catch (err) {
      // Fail-Open Policy: Log error and allow request to proceed if KV operations fail
      console.error('Rate limit KV operation failed, failing open:', err);
    }
  }

  return next();
};
