import { AskRequestPayload, AskResponsePayload } from '../types';

export class RateLimitError extends Error {
  retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds = 3600) {
    super(message);
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class ApiError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

/**
 * Sends RAG request payload to /api/ask endpoint.
 */
export async function sendAskQuery(
  payload: AskRequestPayload
): Promise<AskResponsePayload> {
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 429) {
      const errorJson = await response.json().catch(() => ({}));
      throw new RateLimitError(
        errorJson.message || "You've reached the demo limit (20 requests/hour). Visit availlogic.com to discuss building your own knowledge assistant.",
        errorJson.retryAfterSeconds || 3600
      );
    }

    if (!response.ok) {
      const errorJson = await response.json().catch(() => ({}));
      throw new ApiError(
        errorJson.message || 'An error occurred while processing your request.',
        response.status
      );
    }

    const data: AskResponsePayload = await response.json();
    return data;
  } catch (error) {
    if (error instanceof RateLimitError || error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Network connection failed. Please try again.');
  }
}
