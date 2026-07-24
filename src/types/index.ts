export interface Section {
  id: string;
  parentId?: string;
  title: string;
  content: string;
}

export interface Chunk {
  chunkId: string;
  documentId: string;
  sectionId: string;
  sectionTitle: string;
  text: string;
  keywords: string[];
}

export interface Document {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  version: string;
  sections: Section[];
}

export interface QuickQuestion {
  id: string;
  documentId: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citedSections?: string[];
  timestamp: number;
}

export interface RetrievedChunkInfo {
  chunkId: string;
  sectionId: string;
  relevanceScore?: number;
  relevanceNote?: string;
  textSnippet?: string;
  source?: 'keyword' | 'vector' | 'hybrid';
  rrfScore?: number;
}

export interface RAGInspectionState {
  query: string;
  retrievedChunks: RetrievedChunkInfo[];
  citedSections: string[];
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AskRequestPayload {
  question: string;
  documentId: string;
  relevantChunks: Chunk[];
  conversationHistory?: ConversationTurn[];
}

export interface AskResponsePayload {
  answer: string;
  citedSections: string[];
  retrievedChunks: RetrievedChunkInfo[];
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  retryAfterSeconds?: number;
}
