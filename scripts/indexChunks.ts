import fs from 'fs';
import path from 'path';
import { allChunks } from '../src/data/chunks';

/**
 * Script to prepare NDJSON vector dataset for Cloudflare Vectorize import.
 * Usage:
 *   1. Run: npm run generate:vectors (or npx tsx scripts/indexChunks.ts)
 *   2. Re-create & Clear Cloudflare Vectorize index:
 *      npx wrangler vectorize delete demo-knowledge-vectors
 *      npx wrangler vectorize create demo-knowledge-vectors --dimensions=384 --metric=cosine
 *   3. Import into Vectorize:
 *      npx wrangler vectorize insert demo-knowledge-vectors --file=./dist/vectors.ndjson
 */
async function generateVectorDataset() {
  console.log(`[IndexChunks] Preparing ${allChunks.length} chunks across multi-document dataset for vectorization...`);
  
  const cfAccountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const cfApiToken = process.env.CLOUDFLARE_API_TOKEN;
  const embeddingModel = process.env.EMBEDDING_MODEL_NAME || '@cf/baai/bge-small-en-v1.5';
  const openAiApiKey = process.env.OPENAI_API_KEY;

  const vectors: any[] = [];

  for (const chunk of allChunks) {
    let values: number[] = [];

    if (cfAccountId && cfApiToken) {
      // Generate real embeddings using Cloudflare Workers AI REST API
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${cfAccountId}/ai/run/${embeddingModel}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${cfApiToken}`,
          },
          body: JSON.stringify({
            text: [`${chunk.documentTitle || chunk.documentId} - ${chunk.sectionTitle}: ${chunk.text}`],
          }),
        }
      );

      if (!res.ok) {
        throw new Error(`Cloudflare Workers AI API error (${res.status}): ${await res.text()}`);
      }

      const data = await res.json();
      values = data.result?.data?.[0] || [];
    } else if (openAiApiKey) {
      // Alternative: Generate embeddings using OpenAI text-embedding-3-small
      const res = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiApiKey}`,
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: `${chunk.documentTitle || chunk.documentId} - ${chunk.sectionTitle}: ${chunk.text}`,
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI Embedding API error: ${await res.text()}`);
      }

      const data = await res.json();
      values = data.data[0].embedding;
    } else {
      // Deterministic fallback vector mock (384 dimensions) for local testing
      values = Array.from({ length: 384 }, (_, i) => Math.sin(chunk.chunkId.length + i * 0.1));
    }

    vectors.push({
      id: chunk.chunkId,
      values,
      metadata: {
        documentId: chunk.documentId,
        documentTitle: chunk.documentTitle || chunk.documentId,
        sectionId: chunk.sectionId,
        sectionTitle: chunk.sectionTitle,
        text: chunk.text,
        keywords: chunk.keywords,
      },
    });
  }

  const outputDir = path.resolve(process.cwd(), 'dist');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'vectors.ndjson');
  const ndjsonContent = vectors.map((v) => JSON.stringify(v)).join('\n');
  fs.writeFileSync(outputPath, ndjsonContent, 'utf-8');

  console.log(`[IndexChunks] Successfully generated vector dataset (${vectors.length} chunks) at ${outputPath}`);
  console.log(`[IndexChunks] Run the following commands to re-index into Cloudflare Vectorize:`);
  console.log(`   1. Clear existing index: npx wrangler vectorize delete demo-knowledge-vectors`);
  console.log(`   2. Re-create index:     npx wrangler vectorize create demo-knowledge-vectors --dimensions=384 --metric=cosine`);
  console.log(`   3. Import vectors:      npx wrangler vectorize insert demo-knowledge-vectors --file=${outputPath}`);
}

generateVectorDataset().catch((err) => {
  console.error('[IndexChunks] Error generating vector dataset:', err);
  process.exit(1);
});
