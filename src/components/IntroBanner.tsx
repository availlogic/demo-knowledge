import React from 'react';
import { X, Sparkles } from 'lucide-react';

interface IntroBannerProps {
  onDismiss: () => void;
}

export const IntroBanner: React.FC<IntroBannerProps> = ({ onDismiss }) => {
  return (
    <div className="bg-indigo-50 border-b border-indigo-100 px-4 py-2.5 text-xs md:text-sm text-indigo-950 flex items-center justify-between shadow-inner">
      <div className="flex items-start md:items-center space-x-2">
        <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5 md:mt-0" />
        <p>
          <span className="font-semibold text-indigo-900">Interactive RAG Demo:</span> Ask questions regarding official company policies. All answers are 100% grounded in document text with direct, clickable section citations.
        </p>
      </div>
      <button
        onClick={onDismiss}
        className="text-indigo-400 hover:text-indigo-700 p-1 rounded-md transition-colors shrink-0 ml-2"
        aria-label="Dismiss banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
