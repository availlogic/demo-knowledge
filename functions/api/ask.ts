import { reciprocalRankFusion, FusedChunk } from '../../src/utils/hybridFusion';
import type { Chunk, Citation } from '../../src/types';

interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface AskRequestPayload {
  question: string;
  documentId?: string;
  selectedDocId?: string | null;
  relevantChunks?: Chunk[];
  conversationHistory?: ConversationTurn[];
}

interface Env {
  LLM_API_KEY?: string;
  LLM_BASE_URL?: string;
  LLM_MODEL_NAME?: string;
  EMBEDDING_MODEL_NAME?: string;
  VECTORIZE_INDEX?: any;
  AI?: any;
  QDRANT_URL?: string;
  QDRANT_API_KEY?: string;
}

interface EventContext {
  request: Request;
  env: Env;
}

export function sanitizeConversationHistory(
  history: ConversationTurn[],
  userContent: string
): Array<{ role: 'user' | 'assistant'; content: string }> {
  const raw = Array.isArray(history) ? history.slice(-4) : [];
  const valid = raw.filter(
    (item) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string'
  );

  let startIndex = 0;
  while (startIndex < valid.length && valid[startIndex].role !== 'user') {
    startIndex++;
  }
  const trimmed = valid.slice(startIndex);

  const sanitized: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  for (const turn of trimmed) {
    if (sanitized.length === 0) {
      sanitized.push({ role: turn.role, content: turn.content });
    } else {
      const prevRole = sanitized[sanitized.length - 1].role;
      if (turn.role !== prevRole) {
        sanitized.push({ role: turn.role, content: turn.content });
      } else {
        sanitized[sanitized.length - 1].content = turn.content;
      }
    }
  }

  if (sanitized.length > 0 && sanitized[sanitized.length - 1].role === 'user') {
    sanitized[sanitized.length - 1].content = userContent;
  } else {
    sanitized.push({ role: 'user', content: userContent });
  }

  return sanitized;
}

export const onRequestPost = async (context: EventContext): Promise<Response> => {
  try {
    const payload: AskRequestPayload = await context.request.json();

    if (!payload || !payload.question) {
      return new Response(
        JSON.stringify({
          error: 'Bad Request',
          message: "Missing required field: 'question'.",
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const { question, documentId, selectedDocId, conversationHistory = [] } = payload;
    const relevantChunks = Array.isArray(payload.relevantChunks) ? payload.relevantChunks : [];

    // Branch 2: Edge Vector Search if VectorDB binding is present
    let vectorChunks: Chunk[] = [];
    const activeScope = selectedDocId || documentId;

    if ((context.env.VECTORIZE_INDEX && context.env.AI) || (context.env.QDRANT_URL && context.env.QDRANT_API_KEY)) {
      try {
        if (context.env.VECTORIZE_INDEX && context.env.AI) {
          const embeddingModel = context.env.EMBEDDING_MODEL_NAME || '@cf/baai/bge-small-en-v1.5';
          const embeddingResult = await context.env.AI.run(embeddingModel, {
            text: [question],
          });
          const rawData = (embeddingResult as any)?.data || (embeddingResult as any)?.result?.data;
          let queryVector: number[] | null = null;
          if (Array.isArray(rawData)) {
            if (Array.isArray(rawData[0])) {
              queryVector = rawData[0];
            } else if (typeof rawData[0] === 'number') {
              queryVector = rawData;
            }
          }

          if (queryVector) {
            const queryOptions: any = {
              topK: 5,
              returnMetadata: 'all',
            };
            if (activeScope && activeScope !== 'all') {
              queryOptions.filter = { documentId: activeScope };
            }
            const vectorizeResults = await context.env.VECTORIZE_INDEX.query(queryVector, queryOptions);
            vectorChunks = (vectorizeResults.matches || []).map((m: any) => ({
              chunkId: m.id,
              documentId: m.metadata?.documentId || activeScope || 'handbook',
              documentTitle: m.metadata?.documentTitle || 'Document',
              sectionId: m.metadata?.sectionId || '1.1',
              sectionTitle: m.metadata?.sectionTitle || 'Section',
              text: m.metadata?.text || '',
              keywords: m.metadata?.keywords || [],
            }));
          }
        }
      } catch (vectorError) {
        console.warn('[Cloudflare /api/ask] Vector search branch execution warning:', vectorError);
      }
    }

    // Perform Reciprocal Rank Fusion (RRF) over Branch 1 (Keyword) & Branch 2 (Vector)
    const fusedChunks: FusedChunk[] = reciprocalRankFusion(relevantChunks, vectorChunks, 60, 5);

    // If no relevant chunks were retrieved for the query, check for general/overview queries
    if (fusedChunks.length === 0) {
      const isOverviewQuery = /(about|summary|overview|documents|document library|policies|what are|what is)/i.test(question);
      if (isOverviewQuery) {
        const { allChunks } = await import('../../src/data/chunks');
        const overviewChunks = allChunks.filter((c) => c.sectionId === '1.1');
        const fallbackFused = reciprocalRankFusion(overviewChunks, [], 60, 5);
        if (fallbackFused.length > 0) {
          fusedChunks.push(...fallbackFused);
        }
      }
    }

    if (fusedChunks.length === 0) {
      return new Response(
        JSON.stringify({
          answer:
            "I couldn't find information about that across the company document library. I can only answer questions based on official policy documents (Employee Handbook, IT Security Policy, Travel & Expense Guidelines, and Remote Work Policy). Try asking about leave policies, IT security rules, travel limits, or remote work guidelines.",
          citedSections: [],
          citations: [],
          retrievedChunks: [],
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // Map citations from fusedChunks
    const citations: Citation[] = fusedChunks.map((c) => ({
      documentId: c.documentId,
      documentTitle: c.documentTitle || c.documentId,
      sectionId: c.sectionId,
      matchType: c.source === 'keyword' ? 'lexical' : c.source,
      chunkId: c.chunkId,
      tokenOffsets: c.tokenOffsets || [],
    }));

    // Call Anthropic API if API Key is configured
    if (context.env.LLM_API_KEY) {
      const apiKey = context.env.LLM_API_KEY;
      const baseUrl = context.env.LLM_BASE_URL || 'https://api.anthropic.com/v1/messages';
      const model = context.env.LLM_MODEL_NAME || 'claude-3-5-sonnet-20241022';

      const systemPrompt = `You are the AvailLogic Enterprise Knowledge Assistant. Your sole function is to answer questions using EXCLUSIVELY the provided document chunks below.

STRICT RULES:
1. ONLY answer based on the provided document chunks across all documents. Never assume or use external knowledge.
2. ALWAYS include inline citation badges formatted as [DocTitle - Section X.Y] (e.g. [Handbook - Section 3.2] or [Expense Policy - Section 5.3]) corresponding to the document and section ID where the fact was derived.
3. If the provided chunks do not contain the answer, respond with an empty citations array and an answer explaining that the information was not found in official company documents.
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

      const contextText = fusedChunks
        .map((c) => `[Document: ${c.documentTitle || c.documentId} - Section ${c.sectionId} (${c.sectionTitle})]\n${c.text}`)
        .join('\n\n');

      const userContent = `DOCUMENT CONTEXT:\n${contextText}\n\nUSER QUESTION: ${question}`;
      const apiMessages = sanitizeConversationHistory(conversationHistory, userContent);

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
      
      let parsed: any;
      try {
        // Attempt extracting JSON object from LLM response or strip markdown codeblock wrapper
        const jsonMatch = contentText.match(/\{[\s\S]*\}/);
        const textToParse = jsonMatch
          ? jsonMatch[0]
          : contentText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

        parsed = JSON.parse(textToParse);
      } catch (parseError) {
        console.warn(`[Cloudflare /api/ask] JSON parse failed on LLM output text: "${contentText}". Falling back to raw text response.`, parseError);
        parsed = {
          answer: contentText.trim(),
          citedSections: citations.map((c) => c.sectionId),
          retrievedChunks: fusedChunks.map((c) => ({
            chunkId: c.chunkId,
            sectionId: c.sectionId,
            relevanceNote: `Contains relevant guidelines for section ${c.sectionId}.`,
          })),
        };
      }

      // Enrich response with citations and telemetry
      parsed.citations = citations;
      if (Array.isArray(parsed.retrievedChunks)) {
        parsed.retrievedChunks = parsed.retrievedChunks.map((rc: any) => {
          const matchFused = fusedChunks.find((f) => f.chunkId === rc.chunkId || f.sectionId === rc.sectionId);
          return {
            ...rc,
            documentId: matchFused?.documentId,
            documentTitle: matchFused?.documentTitle,
            source: matchFused?.source || 'keyword',
            rrfScore: matchFused?.rrfScore || 0,
            tokenOffsets: matchFused?.tokenOffsets || [],
          };
        });
      }

      return new Response(JSON.stringify(parsed), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Fallback Offline Generator for environments without LLM_API_KEY
    const primaryChunk = fusedChunks[0];
    const sectionId = primaryChunk.sectionId;
    const docName = primaryChunk.documentTitle || primaryChunk.documentId;
    const answerText = `According to **[${docName} - Section ${sectionId}]**, ${primaryChunk.text}`;

    const responsePayload = {
      answer: answerText,
      citedSections: [sectionId],
      citations,
      retrievedChunks: fusedChunks.map((c) => ({
        chunkId: c.chunkId,
        documentId: c.documentId,
        documentTitle: c.documentTitle,
        sectionId: c.sectionId,
        relevanceNote: `Contains relevant policy guidelines for section ${c.sectionId}.`,
        textSnippet: c.text,
        source: c.source,
        rrfScore: c.rrfScore,
        tokenOffsets: c.tokenOffsets || [],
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
