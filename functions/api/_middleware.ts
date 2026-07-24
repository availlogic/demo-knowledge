interface Env {
  RATE_LIMIT_KV?: {
    get(key: string, type: 'json'): Promise<{ count: number; firstRequest: number; lastRequest: number } | null>;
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

  const clientIp = request.headers.get('CF-Connecting-IP') || '127.0.0.1';
  const now = new Date();
  const dateHourStr = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}-${String(now.getUTCHours()).padStart(2, '0')}`;
  const kvKey = `rate:${clientIp}:${dateHourStr}`;
  const maxLimit = parseInt(env.RATE_LIMIT_MAX || '20', 10);

  // If KV is available in Cloudflare Pages environment
  if (env.RATE_LIMIT_KV) {
    const existing = await env.RATE_LIMIT_KV.get(kvKey, 'json');
    const count = existing?.count || 0;

    if (count >= maxLimit) {
      return new Response(
        JSON.stringify({
          error: 'Too Many Requests',
          message: "You've reached the demo limit (20 requests/hour). Visit availlogic.com to discuss building your own knowledge assistant.",
          retryAfterSeconds: 3600,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '3600',
          },
        }
      );
    }

    const newRecord = {
      count: count + 1,
      firstRequest: existing?.firstRequest || Date.now(),
      lastRequest: Date.now(),
    };

    await env.RATE_LIMIT_KV.put(kvKey, JSON.stringify(newRecord), {
      expirationTtl: 3600,
    });
  }

  return next();
};
