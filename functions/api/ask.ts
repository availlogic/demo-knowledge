interface Chunk {
  chunkId: string;
  documentId: string;
  sectionId: string;
  sectionTitle: string;
  text: string;
  keywords?: string[];
}

interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface AskRequestPayload {
  question: string;
  documentId: string;
  relevantChunks: Chunk[];
  conversationHistory?: ConversationTurn[];
}

interface Env {
  LLM_API_KEY?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL_NAME?: string;
}

interface EventContext {
  request: Request;
  env: Env;
}

export const onRequestPost = async (context: EventContext): Promise<Response> => {
  try {
    const payload: AskRequestPayload = await context.request.json();

    if (!payload || !payload.question || !Array.isArray(payload.relevantChunks)) {
      return new Response(
        JSON.stringify({
          error: 'Bad Request',
          message: "Missing required field: 'question' or 'relevantChunks'.",
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const { question, relevantChunks, conversationHistory = [] } = payload;

    // Truncate history to 4 recent turns per ISSUE-03 / API_Spec
    const truncatedHistory = conversationHistory.slice(-4);

    // If no relevant chunks were retrieved for the query, return out-of-scope refusal
    if (relevantChunks.length === 0) {
      return new Response(
        JSON.stringify({
          answer:
            "I couldn't find information about that in the company documentation. I can only answer questions based on official policy documents (Employee Handbook, IT Security Policy, and Travel & Expense Guidelines). Try asking about annual leave, expense limits, IT security procedures, or working hours.",
          citedSections: [],
          retrievedChunks: [],
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Call Anthropic API if API Key is configured
    if (context.env.LLM_API_KEY) {
      const apiKey = context.env.LLM_API_KEY;
      const baseUrl = context.env.LLM_BASE_URL || 'https://api.anthropic.com/v1/messages';
      const model = context.env.LLM_MODEL_NAME || 'claude-3-5-sonnet-20241022';

      const systemPrompt = `You are the AvailLogic Enterprise Knowledge Assistant. Your sole function is to answer questions using EXCLUSIVELY the provided document chunks below.

STRICT RULES:
1. ONLY answer based on the provided document chunks. Never assume or use external knowledge.
2. ALWAYS include inline citation badges formatted as [Section X.Y] corresponding to the section ID where the fact was derived.
3. If the provided chunks do not contain the answer, respond with an empty citedSections array and an answer explaining that the information was not found in official company documents.
4. Keep answers clear, direct, and concise (2-4 sentences).
5. Highlight numbers, figures, and thresholds in bold (**text**).
6. Format your output strictly as a single, valid JSON object matching this schema:
{
  "answer": "string",
  "citedSections": ["string"],
  "retrievedChunks": [
    {
      "chunkId": "string",
      "sectionId": "string",
      "relevanceNote": "string"
    }
  ]
}`;

      const contextText = relevantChunks
        .map((c) => `[Section ${c.sectionId} - ${c.sectionTitle}]\n${c.text}`)
        .join('\n\n');

      const userContent = `DOCUMENT CONTEXT:\n${contextText}\n\nUSER QUESTION: ${question}`;

      const apiMessages = [
        ...truncatedHistory.map((h) => ({ role: h.role, content: h.content })),
        { role: 'user', content: userContent },
      ];

      const llmResponse = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system: systemPrompt,
          messages: apiMessages,
        }),
      });

      if (!llmResponse.ok) {
        const errorResponseBody = await llmResponse.text();
        console.error(
          `[Cloudflare /api/ask] LLM Gateway error. Status: ${llmResponse.status}, URL: ${baseUrl}, Body: ${errorResponseBody}`
        );
        throw new Error(`LLM Gateway returned status ${llmResponse.status}: ${errorResponseBody}`);
      }

      const llmResult = await llmResponse.json();
      const contentText = llmResult.content?.[0]?.text || '';
      
      // Strip markdown codeblock wrapper (e.g. ```json ... ```)
      const cleanJsonText = contentText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

      let parsed: any;
      try {
        parsed = JSON.parse(cleanJsonText);
      } catch (parseError) {
        console.error(`[Cloudflare /api/ask] JSON parse failed on LLM output text: "${contentText}"`, parseError);
        throw parseError;
      }

      return new Response(JSON.stringify(parsed), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Fallback Offline Generator for environments without LLM_API_KEY
    const primaryChunk = relevantChunks[0];
    const sectionId = primaryChunk.sectionId;
    const answerText = `According to [Section ${sectionId}], ${primaryChunk.text}`;

    const responsePayload = {
      answer: answerText,
      citedSections: [sectionId],
      retrievedChunks: relevantChunks.map((c) => ({
        chunkId: c.chunkId,
        sectionId: c.sectionId,
        relevanceNote: `Contains relevant policy guidelines for section ${c.sectionId}.`,
        textSnippet: c.text,
      })),
    };

    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[Cloudflare /api/ask] Unhandled request exception:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal Server Error',
        message: 'An error occurred while generating the answer. Please try again.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
