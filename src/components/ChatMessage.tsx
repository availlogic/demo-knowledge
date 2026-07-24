import React from 'react';
import { Bot, User } from 'lucide-react';
import { ChatMessage as ChatMessageType, Citation } from '../types';
import { CitationBadge } from './CitationBadge';

interface ChatMessageProps {
  message: ChatMessageType;
  onCitationClick: (sectionId: string, citation?: Citation) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onCitationClick,
}) => {
  const isUser = message.role === 'user';

  // Helper to render message content with CitationBadges and bold text formatting
  const renderFormattedContent = (content: string) => {
    // Regex matching [DocTitle - Section X.Y] or [Section X.Y]
    const citationRegex = /\[(?:([^\]]+?)\s*-\s*)?Section\s+([0-9]+(?:\.[0-9]+)*)\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = citationRegex.exec(content)) !== null) {
      const matchIndex = match.index;
      const fullMatch = match[0];
      const docTitle = match[1];
      const sectionId = match[2];

      // Find matching citation object if present
      const matchedCitation = message.citations?.find(
        (c) => c.sectionId === sectionId || (docTitle && c.documentTitle?.toLowerCase().includes(docTitle.toLowerCase()))
      );

      // Add text before citation
      if (matchIndex > lastIndex) {
        parts.push(content.substring(lastIndex, matchIndex));
      }

      // Add CitationBadge component
      parts.push(
        <CitationBadge
          key={`citation-${matchIndex}-${sectionId}`}
          sectionId={sectionId}
          citation={matchedCitation}
          displayLabel={docTitle ? `${docTitle} - Sec ${sectionId}` : `Section ${sectionId}`}
          onCitationClick={onCitationClick}
        />
      );

      lastIndex = matchIndex + fullMatch.length;
    }

    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }

    // Now format bold text (**text**) inside string segments
    return parts.map((part, idx) => {
      if (typeof part !== 'string') return part;

      const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
      return boldParts.map((subPart, subIdx) => {
        if (subPart.startsWith('**') && subPart.endsWith('**')) {
          return (
            <strong key={`bold-${idx}-${subIdx}`} className="font-semibold text-slate-900">
              {subPart.slice(2, -2)}
            </strong>
          );
        }
        return subPart;
      });
    });
  };

  return (
    <div
      className={`flex items-start space-x-3 mb-4 ${
        isUser ? 'flex-row-reverse space-x-reverse' : ''
      }`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white font-semibold text-xs shadow-sm ${
          isUser ? 'bg-slate-700' : 'bg-indigo-600'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs md:text-sm shadow-xs leading-relaxed ${
          isUser
            ? 'bg-slate-100 text-slate-800 rounded-tr-none border border-slate-200'
            : 'bg-white text-slate-800 rounded-tl-none border border-slate-200'
        }`}
      >
        {renderFormattedContent(message.content)}
      </div>
    </div>
  );
};
