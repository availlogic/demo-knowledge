import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { onRequestPost } from '../../functions/api/ask';

describe('functions/api/ask.ts handler logging and error handling', () => {
  let consoleErrorSpy: any;
  let consoleWarnSpy: any;

  beforeEach(() => {
    vi.restoreAllMocks();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  it('logs console.error and details when LLM Gateway returns a non-200 status', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => '{"error": {"type": "authentication_error", "message": "invalid x-api-key"}}',
    } as Response);

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'What is the leave policy?',
        documentId: 'handbook',
        relevantChunks: [
          {
            chunkId: 'hb-1',
            documentId: 'handbook',
            sectionId: '3.1',
            sectionTitle: 'Leave',
            text: 'Leave is 25 days.',
          },
        ],
      }),
    });

    const response = await onRequestPost({
      request,
      env: { LLM_API_KEY: 'sk-invalid-key' },
    });

    expect(response.status).toBe(500);
    expect(consoleErrorSpy).toHaveBeenCalled();
    const loggedMessage = consoleErrorSpy.mock.calls.map((call: any) => call.join(' ')).join('\n');
    expect(loggedMessage).toContain('401');
    expect(loggedMessage).toContain('authentication_error');
  });

  it('strips markdown codeblocks from LLM response before parsing JSON', async () => {
    const validJsonInMarkdown = `\`\`\`json
{
  "answer": "According to [Section 3.1], leave is 25 days.",
  "citedSections": ["3.1"],
  "retrievedChunks": []
}
\`\`\``;

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        content: [{ text: validJsonInMarkdown }],
      }),
    } as Response);

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'What is the leave policy?',
        documentId: 'handbook',
        relevantChunks: [
          {
            chunkId: 'hb-1',
            documentId: 'handbook',
            sectionId: '3.1',
            sectionTitle: 'Leave',
            text: 'Leave is 25 days.',
          },
        ],
      }),
    });

    const response = await onRequestPost({
      request,
      env: { LLM_API_KEY: 'sk-valid-key' },
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.answer).toContain('25 days');
    expect(body.citedSections).toEqual(['3.1']);
  });

  it('logs console.error when JSON parsing of LLM response fails', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        content: [{ text: 'This is not valid JSON' }],
      }),
    } as Response);

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'What is the leave policy?',
        documentId: 'handbook',
        relevantChunks: [
          {
            chunkId: 'hb-1',
            documentId: 'handbook',
            sectionId: '3.1',
            sectionTitle: 'Leave',
            text: 'Leave is 25 days.',
          },
        ],
      }),
    });

    const response = await onRequestPost({
      request,
      env: { LLM_API_KEY: 'sk-valid-key' },
    });

    expect(response.status).toBe(500);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
