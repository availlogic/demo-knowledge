import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';
import { QuickQuestions } from './QuickQuestions';
import { RateLimitBanner } from './RateLimitBanner';

interface ChatPanelProps {
  messages: ChatMessageType[];
  activeDocumentId: string;
  isLoading: boolean;
  isRateLimited: boolean;
  onSendMessage: (queryText: string) => void;
  onCitationClick: (sectionId: string) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  activeDocumentId,
  isLoading,
  isRateLimited,
  onSendMessage,
  onCitationClick,
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isLoading || isRateLimited) return;

    onSendMessage(trimmed);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 border-r border-slate-200">
      {/* Messages Scroll Feed */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Render Quick Questions if conversation is early */}
        {messages.length <= 2 && (
          <QuickQuestions
            documentId={activeDocumentId}
            onSelectQuestion={onSendMessage}
            disabled={isLoading || isRateLimited}
          />
        )}

        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            onCitationClick={onCitationClick}
          />
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex items-center space-x-2 text-slate-500 text-xs py-2 px-3 bg-white rounded-xl w-fit border border-slate-200 shadow-xs mb-4">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            <span>Searching document chunks & generating grounded answer...</span>
          </div>
        )}

        {/* Rate limit warning banner */}
        {isRateLimited && <RateLimitBanner />}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="bg-white border-t border-slate-200 p-3">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isRateLimited
                ? 'Rate limit reached (20 req/hr)...'
                : 'Ask a policy question (e.g. "How many days of annual leave?")...'
            }
            disabled={isLoading || isRateLimited}
            maxLength={500}
            rows={1}
            className="w-full resize-none bg-stone-50 border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-xl py-2.5 pl-3.5 pr-12 text-xs md:text-sm text-slate-800 focus:outline-none disabled:opacity-50 disabled:bg-slate-100 transition-colors"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading || isRateLimited}
            className="absolute right-2 text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 p-2 rounded-lg transition-colors shadow-xs disabled:cursor-not-allowed"
            aria-label="Send question"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
        <div className="flex justify-between items-center mt-1 px-1 text-[10px] text-slate-400">
          <span>Press Enter to submit</span>
          <span>{inputText.length}/500</span>
        </div>
      </div>
    </div>
  );
};
