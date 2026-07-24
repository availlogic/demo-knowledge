import React from 'react';
import { Bookmark } from 'lucide-react';

interface CitationBadgeProps {
  sectionId: string;
  onCitationClick: (sectionId: string) => void;
}

export const CitationBadge: React.FC<CitationBadgeProps> = ({
  sectionId,
  onCitationClick,
}) => {
  return (
    <button
      onClick={() => onCitationClick(sectionId)}
      className="inline-flex items-center space-x-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 border border-indigo-200/80 px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors shadow-xs mx-1 align-baseline group"
      title={`Click to view source text in section ${sectionId}`}
      aria-label={`Section ${sectionId}`}
    >
      <Bookmark className="w-3 h-3 text-indigo-600 group-hover:scale-110 transition-transform" />
      <span>Section {sectionId}</span>
    </button>
  );
};
