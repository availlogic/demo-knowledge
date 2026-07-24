export interface Section {
  id: string;
  documentId?: string;
  parentId?: string;
  title: string;
  content: string;
}

export interface TokenOffset {
  term: string;
  start: number;
  end: number;
}

export interface Chunk {
  chunkId: string;
  documentId: string;
  documentTitle?: string;
  sectionId: string;
  sectionTitle: string;
  text: string;
  keywords: string[];
  tokenOffsets?: TokenOffset[];
  vectorEmbedding?: number[];
}

export interface Document {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  category?: string;
  version: string;
  sections: Section[];
}

export interface QuickQuestion {
  id: string;
  documentId: string;
  text: string;
}

export interface Citation {
  documentId: string;
  documentTitle: string;
  sectionId: string;
  matchType: 'lexical' | 'vector' | 'hybrid' | 'keyword';
  chunkId: string;
  tokenOffsets: TokenOffset[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citedSections?: string[];
  citations?: Citation[];
  timestamp: number;
}

export interface RetrievedChunkInfo {
  chunkId: string;
  documentId?: string;
  documentTitle?: string;
  sectionId: string;
  relevanceScore?: number;
  relevanceNote?: string;
  textSnippet?: string;
  source?: 'keyword' | 'vector' | 'hybrid';
  lexicalRank?: number;
  vectorRank?: number;
  rrfScore?: number;
  tokenOffsets?: TokenOffset[];
}

export interface RAGInspectionState {
  query: string;
  retrievedChunks: RetrievedChunkInfo[];
  citedSections: string[];
  citations?: Citation[];
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AskRequestPayload {
  question: string;
  documentId?: string;
  selectedDocId?: string | null;
  relevantChunks?: Chunk[];
  conversationHistory?: ConversationTurn[];
}

export interface AskResponsePayload {
  answer: string;
  citedSections: string[];
  citations?: Citation[];
  retrievedChunks: RetrievedChunkInfo[];
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  retryAfterSeconds?: number;
}
