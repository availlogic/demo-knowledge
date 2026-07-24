import { Chunk, TokenOffset } from '../types';
import { allChunks } from '../data/chunks';

export interface RetrievalOptions {
  limit?: number;
  minScoreThreshold?: number;
}

const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during',
  'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
  'me', 'more', 'most', 'my', 'myself',
  'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'she', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very',
  'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with',
  'you', 'your', 'yours', 'yourself', 'yourselves'
]);

/**
 * Tokenize query text and filter out common stop words.
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

/**
 * Calculates character start and end offsets for matched terms in chunk text.
 */
function findTokenOffsets(queryTokens: string[], text: string): TokenOffset[] {
  const offsets: TokenOffset[] = [];
  const lowerText = text.toLowerCase();

  for (const token of queryTokens) {
    if (!token || token.length < 2) continue;
    const regex = new RegExp(`\\b${token}\\b`, 'gi');
    let match: RegExpExecArray | null;

    while ((match = regex.exec(lowerText)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const originalTerm = text.slice(start, end);

      // Avoid exact duplicates
      if (!offsets.some((o) => o.start === start && o.end === end)) {
        offsets.push({ term: originalTerm, start, end });
      }
    }
  }

  return offsets.sort((a, b) => a.start - b.start);
}

/**
 * Calculates a match score between query tokens and chunk text/keywords.
 */
function calculateScore(queryTokens: string[], chunk: Chunk): { score: number; offsets: TokenOffset[] } {
  if (queryTokens.length === 0) return { score: 0, offsets: [] };

  const chunkTextLower = (chunk.text || '').toLowerCase();
  const chunkTitleLower = (chunk.sectionTitle || '').toLowerCase();
  const keywords = Array.isArray(chunk.keywords) ? chunk.keywords : [];

  let matches = 0;

  for (const token of queryTokens) {
    let matchedInToken = false;
    const tokenRegex = new RegExp(`\\b${token}\\b`, 'i');

    // Check keywords (highest weight)
    for (const kw of keywords) {
      if (kw && kw.toLowerCase().includes(token)) {
        matches += 1.5;
        matchedInToken = true;
        break;
      }
    }

    // Check title
    if (!matchedInToken && tokenRegex.test(chunkTitleLower)) {
      matches += 1.2;
      matchedInToken = true;
    }

    // Check text body with word boundary
    if (!matchedInToken && tokenRegex.test(chunkTextLower)) {
      matches += 1.0;
    }
  }

  const score = Math.min(1.0, matches / Math.max(1, queryTokens.length));
  const offsets = findTokenOffsets(queryTokens, chunk.text || '');

  return { score, offsets };
}

/**
 * Searches in-memory dataset chunks for keywords and n-grams matching user query.
 */
export function retrieveRelevantChunks(
  query: string,
  documentId?: string | null,
  options?: RetrievalOptions
): Chunk[] {
  const limit = options?.limit ?? 5;
  const minScoreThreshold = options?.minScoreThreshold ?? 0.1;

  // Filter chunks: if documentId is null, undefined, 'all', or empty, query ALL chunks
  const isGlobal = !documentId || documentId === 'all';
  const scopedChunks = isGlobal
    ? allChunks
    : allChunks.filter((c) => c.documentId === documentId);

  const queryTokens = tokenize(query);

  if (queryTokens.length === 0) {
    return [];
  }

  const scored = scopedChunks.map((chunk) => {
    const { score, offsets } = calculateScore(queryTokens, chunk);
    return {
      chunk: {
        ...chunk,
        tokenOffsets: offsets
      },
      score
    };
  });

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score);

  // Filter by threshold and return top N
  return scored
    .filter((item) => item.score >= minScoreThreshold)
    .slice(0, limit)
    .map((item) => item.chunk);
}
