import { useState } from 'react';
import { MessageSquare, FileText, ArrowLeft } from 'lucide-react';
import { ChatMessage, RetrievedChunkInfo, Document, Citation, TokenOffset } from './types';
import { documentsRegistry } from './data/documents';
import { retrieveRelevantChunks } from './utils/chunkRetrieval';
import { sendAskQuery, RateLimitError } from './utils/api';
import { Topbar } from './components/Topbar';
import { IntroBanner } from './components/IntroBanner';
import { ChatPanel } from './components/ChatPanel';
import { DocumentViewer } from './components/DocumentViewer';
import { RAGPanel } from './components/RAGPanel';
import { HelpModal } from './components/HelpModal';
import { useIframeAutoHeight } from './hooks/useIframeAutoHeight';

export function App() {
  // Enable iframe auto-height communication with parent window
  useIframeAutoHeight();

  const [activeDocumentId, setActiveDocumentId] = useState<string>('all');
  const [activeViewingDocId, setActiveViewingDocId] = useState<string>('handbook');
  const [activeTab, setActiveTab] = useState<'ask' | 'document'>('ask');
  const [isBannerVisible, setIsBannerVisible] = useState<boolean>(true);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRateLimited, setIsRateLimited] = useState<boolean>(false);
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(null);
  const [activeTokenOffsets, setActiveTokenOffsets] = useState<TokenOffset[]>([]);

  // Conversation history state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        'Welcome! I am the AvailLogic Enterprise Knowledge Assistant. Ask me any question across our enterprise document library (Employee Handbook, IT Security Policy, Travel & Expense Guidelines, and Remote Work Policy). Every answer uses Hybrid Search (lexical token matching + semantic vector matching) with precise citations.',
      timestamp: Date.now(),
    },
  ]);

  // RAG Telemetry Inspection state
  const [lastQuery, setLastQuery] = useState<string>('');
  const [retrievedChunks, setRetrievedChunks] = useState<RetrievedChunkInfo[]>([]);
  const [citedSections, setCitedSections] = useState<string[]>([]);
  const [citations, setCitations] = useState<Citation[]>([]);

  // Get active viewing document object
  const currentDocument: Document =
    documentsRegistry[activeViewingDocId] || documentsRegistry[activeDocumentId] || documentsRegistry['handbook'];

  // Document Switch Handler
  const handleSelectDocument = (docId: string) => {
    setActiveDocumentId(docId);
    if (docId !== 'all' && documentsRegistry[docId]) {
      setActiveViewingDocId(docId);
    }
    setHighlightedSectionId(null);
    setActiveTokenOffsets([]);
    setRetrievedChunks([]);
    setCitedSections([]);
    setCitations([]);
    setLastQuery('');
  };

  // Citation Click Handler
  const handleCitationClick = (sectionId: string, citation?: Citation) => {
    if (citation) {
      if (citation.documentId && documentsRegistry[citation.documentId]) {
        setActiveViewingDocId(citation.documentId);
      }
      if (citation.tokenOffsets) {
        setActiveTokenOffsets(citation.tokenOffsets);
      }
    }
    setHighlightedSectionId(sectionId);

    // On mobile (<768px), automatically switch tab to "Document"
    if (window.innerWidth < 768) {
      setActiveTab('document');
    }
  };

  // Submit Q&A Handler
  const handleSendMessage = async (queryText: string) => {
    if (isLoading || isRateLimited) return;

    // Append user message
    const userMsgId = `user-${Date.now()}`;
    const newMessages: ChatMessage[] = [
      ...messages,
      {
        id: userMsgId,
        role: 'user',
        content: queryText,
        timestamp: Date.now(),
      },
    ];

    setMessages(newMessages);
    setIsLoading(true);
    setLastQuery(queryText);

    try {
      // Step 1: Execute client-side retrieval over active document chunks (global if 'all')
      const matchedChunks = retrieveRelevantChunks(queryText, activeDocumentId, {
        limit: 5,
        minScoreThreshold: 0.1,
      });

      // Step 2: Prepare history turns (up to 4 recent turns from existing conversation history)
      const historyTurns = messages.slice(-4).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Step 3: Dispatch API call
      const response = await sendAskQuery({
        question: queryText,
        selectedDocId: activeDocumentId,
        documentId: activeDocumentId,
        relevantChunks: matchedChunks,
        conversationHistory: historyTurns,
      });

      // Step 4: Update UI state with answer
      const aiMsgId = `assistant-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          role: 'assistant',
          content: response.answer,
          citedSections: response.citedSections,
          citations: response.citations,
          timestamp: Date.now(),
        },
      ]);

      setCitedSections(response.citedSections || []);
      setCitations(response.citations || []);
      setRetrievedChunks(response.retrievedChunks || []);

      // If citations exist, auto scroll to primary citation
      if (response.citations && response.citations.length > 0) {
        const primary = response.citations[0];
        handleCitationClick(primary.sectionId, primary);
      } else if (response.citedSections && response.citedSections.length > 0) {
        handleCitationClick(response.citedSections[0]);
      }
    } catch (error) {
      if (error instanceof RateLimitError) {
        setIsRateLimited(true);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: 'assistant',
            content:
              'An unexpected network error occurred while generating your answer. Please check your connection and try again.',
            timestamp: Date.now(),
          },
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-stone-50 text-slate-800">
      {/* Topbar */}
      <Topbar onOpenHelp={() => setIsHelpModalOpen(true)} />

      {/* Intro Banner */}
      {isBannerVisible && (
        <IntroBanner onDismiss={() => setIsBannerVisible(false)} />
      )}

      {/* Mobile Tabbed Navigation Bar (<768px) */}
      <div className="md:hidden flex border-b border-slate-200 bg-white">
        <button
          onClick={() => setActiveTab('ask')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'ask'
              ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Ask Assistant</span>
        </button>

        <button
          onClick={() => setActiveTab('document')}
          className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center space-x-2 border-b-2 transition-colors ${
            activeTab === 'document'
              ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Document Source</span>
        </button>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Chat Panel (45% Desktop width) */}
        <div
          className={`w-full md:w-[45%] h-full ${
            activeTab === 'ask' ? 'block' : 'hidden md:block'
          }`}
        >
          <ChatPanel
            messages={messages}
            activeDocumentId={activeDocumentId}
            isLoading={isLoading}
            isRateLimited={isRateLimited}
            onSendMessage={handleSendMessage}
            onCitationClick={handleCitationClick}
          />
        </div>

        {/* Right Document Viewer (55% Desktop width) */}
        <div
          className={`w-full md:w-[55%] h-full relative ${
            activeTab === 'document' ? 'block' : 'hidden md:block'
          }`}
        >
          {/* Mobile Back to Chat Floating Button */}
          {activeTab === 'document' && (
            <button
              onClick={() => setActiveTab('ask')}
              className="md:hidden absolute top-3 right-4 z-20 flex items-center space-x-1.5 bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-md hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Chat</span>
            </button>
          )}

          <DocumentViewer
            document={currentDocument}
            activeDocumentId={activeDocumentId}
            highlightedSectionId={highlightedSectionId}
            activeTokenOffsets={activeTokenOffsets}
            onSelectDocument={handleSelectDocument}
          />
        </div>
      </div>

      {/* RAG Telemetry Transparency Panel */}
      <RAGPanel
        query={lastQuery}
        retrievedChunks={retrievedChunks}
        citedSections={citedSections}
        citations={citations}
      />

      {/* Help & Info Overlay Modal */}
      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
      />
    </div>
  );
}

export default App;
