interface VectorSearchPayload {
  question: string;
  documentId: string;
  topK?: number;
}

interface Env {
  VECTORIZE_INDEX?: {
    query: (
      vector: number[],
      options?: { topK?: number; filter?: Record<string, any> }
    ) => Promise<{
      matches: Array<{
        id: string;
        score: number;
        metadata?: {
          documentId?: string;
          sectionId?: string;
          sectionTitle?: string;
          text?: string;
          keywords?: string[];
        };
      }>;
    }>;
  };
  AI?: {
    run: (
      model: string,
      input: { text: string | string[] }
    ) => Promise<{ data: number[][] }>;
  };
  EMBEDDING_MODEL_NAME?: string;
  QDRANT_URL?: string;
  QDRANT_API_KEY?: string;
}

interface EventContext {
  request: Request;
  env: Env;
}

export const onRequestPost = async (context: EventContext): Promise<Response> => {
  try {
    const payload: VectorSearchPayload = await context.request.json();

    if (!payload || !payload.question || !payload.documentId) {
      return new Response(
        JSON.stringify({
          error: 'Bad Request',
          message: "Missing required field: 'question' or 'documentId'.",
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const { question, documentId, topK = 5 } = payload;

    // Option A: Cloudflare Vectorize + Workers AI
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
          topK,
          returnMetadata: 'all',
        };
        if (documentId && documentId !== 'all') {
          queryOptions.filter = { documentId };
        }
        const vectorizeResults = await context.env.VECTORIZE_INDEX.query(queryVector, queryOptions);

        const vectorChunks = (vectorizeResults.matches || []).map((match) => ({
          chunkId: match.id,
          documentId: match.metadata?.documentId || documentId,
          sectionId: match.metadata?.sectionId || '1.1',
          sectionTitle: match.metadata?.sectionTitle || 'Section',
          text: match.metadata?.text || '',
          keywords: match.metadata?.keywords || [],
          score: match.score,
        }));

        return new Response(JSON.stringify({ vectorChunks }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // Option B: Qdrant Cloud REST API
    if (context.env.QDRANT_URL && context.env.QDRANT_API_KEY) {
      const qdrantUrl = `${context.env.QDRANT_URL.replace(/\/$/, '')}/collections/demo-knowledge-vectors/points/search`;
      const qdrantRes = await fetch(qdrantUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': context.env.QDRANT_API_KEY,
        },
        body: JSON.stringify({
          limit: topK,
          filter: {
            must: [{ key: 'documentId', match: { value: documentId } }],
          },
          with_payload: true,
        }),
      });

      if (qdrantRes.ok) {
        const qdrantData = await qdrantRes.json();
        const vectorChunks = (qdrantData.result || []).map((point: any) => ({
          chunkId: point.id,
          documentId: point.payload?.documentId || documentId,
          sectionId: point.payload?.sectionId || '1.1',
          sectionTitle: point.payload?.sectionTitle || 'Section',
          text: point.payload?.text || '',
          score: point.score,
        }));

        return new Response(JSON.stringify({ vectorChunks }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // Default Fallback: No VectorDB configured, return empty vectorChunks gracefully
    return new Response(JSON.stringify({ vectorChunks: [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[Cloudflare /api/vectorSearch] Unhandled exception:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal Server Error',
        message: 'An error occurred during vector search execution.',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
