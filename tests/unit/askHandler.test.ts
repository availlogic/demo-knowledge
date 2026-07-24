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

  it('handles plain text LLM response gracefully with 200 fallback instead of 500 crash', async () => {
    const plainTextResponse = 'Per TechCorp policy, working from a coffee shop in another country is permitted provided...';

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        content: [{ text: plainTextResponse }],
      }),
    } as Response);

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'Can I work from a coffee shop abroad?',
        documentId: 'remote-policy',
        relevantChunks: [
          {
            chunkId: 'rem-1',
            documentId: 'remote-policy',
            sectionId: '2.1',
            sectionTitle: 'Location Rules',
            text: 'Working abroad is permitted up to 30 days.',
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
    expect(body.answer).toBe(plainTextResponse);
    expect(body.citations).toHaveLength(1);
    expect(body.citedSections).toEqual(['2.1']);
    expect(consoleWarnSpy).toHaveBeenCalled();
  });

  it('extracts JSON object when LLM output includes preamble text before JSON block', async () => {
    const preambleWithJson = `Here is the response based on documents:
\`\`\`json
{
  "answer": "Working abroad is allowed for 30 days.",
  "citedSections": ["2.1"],
  "retrievedChunks": []
}
\`\`\``;

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        content: [{ text: preambleWithJson }],
      }),
    } as Response);

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'Can I work abroad?',
        documentId: 'remote-policy',
        relevantChunks: [
          {
            chunkId: 'rem-1',
            documentId: 'remote-policy',
            sectionId: '2.1',
            sectionTitle: 'Location Rules',
            text: 'Working abroad is permitted up to 30 days.',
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
    expect(body.answer).toBe('Working abroad is allowed for 30 days.');
    expect(body.citedSections).toEqual(['2.1']);
  });

  it('sanitizes conversationHistory so message history starts with user role and alternates roles', async () => {
    let capturedBody: any = null;
    global.fetch = vi.fn().mockImplementation(async (_url, options) => {
      capturedBody = JSON.parse(options.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          content: [
            {
              text: JSON.stringify({
                answer: 'Sanitized answer.',
                citedSections: ['1.1'],
                retrievedChunks: [],
              }),
            },
          ],
        }),
      } as Response;
    });

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'what day is it today?',
        selectedDocId: 'all',
        relevantChunks: [
          {
            chunkId: 'hb-1',
            documentId: 'handbook',
            sectionId: '1.1',
            sectionTitle: 'Welcome',
            text: 'Welcome chunk.',
          },
        ],
        conversationHistory: [
          { role: 'assistant', content: 'Turn 1 answer' },
          { role: 'user', content: 'what are the documents about?' },
          { role: 'assistant', content: 'Turn 2 fallback answer' },
          { role: 'user', content: 'what day is it today?' },
        ],
      }),
    });

    const response = await onRequestPost({
      request,
      env: { LLM_API_KEY: 'sk-valid-key' },
    });

    expect(response.status).toBe(200);
    expect(capturedBody).not.toBeNull();
    const messages = capturedBody.messages;
    
    // First message role must be 'user'
    expect(messages[0].role).toBe('user');
    
    // Roles must alternate strictly: user, assistant, user...
    for (let i = 0; i < messages.length - 1; i++) {
      expect(messages[i].role).not.toBe(messages[i + 1].role);
    }
  });

  it('queries Vectorize without empty filter object when activeScope is all and sets returnMetadata to all', async () => {
    const mockVectorizeIndex = {
      query: vi.fn().mockResolvedValue({
        matches: [
          {
            id: 'vec-1',
            score: 0.9,
            metadata: {
              documentId: 'handbook',
              sectionId: '1.1',
              sectionTitle: 'Welcome',
              text: 'Overview text.',
            },
          },
        ],
      }),
    };

    const mockAi = {
      run: vi.fn().mockResolvedValue({
        shape: [1, 384],
        data: [[0.1, 0.2]],
      }),
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        content: [
          {
            text: JSON.stringify({
              answer: 'Vector answer.',
              citedSections: ['1.1'],
              retrievedChunks: [],
            }),
          },
        ],
      }),
    } as Response);

    const request = new Request('http://localhost/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'what are the documents about?',
        selectedDocId: 'all',
      }),
    });

    const response = await onRequestPost({
      request,
      env: {
        LLM_API_KEY: 'sk-valid-key',
        VECTORIZE_INDEX: mockVectorizeIndex,
        AI: mockAi,
      },
    });

    expect(response.status).toBe(200);
    expect(mockVectorizeIndex.query).toHaveBeenCalled();
    const queryArgs = mockVectorizeIndex.query.mock.calls[0][1];
    expect(queryArgs.returnMetadata).toBe('all');
    expect(queryArgs.filter).toBeUndefined();
  });
});

