import React from 'react';
import { Bookmark } from 'lucide-react';
import { Citation } from '../types';

interface CitationBadgeProps {
  sectionId: string;
  citation?: Citation;
  displayLabel?: string;
  onCitationClick: (sectionId: string, citation?: Citation) => void;
}

export const CitationBadge: React.FC<CitationBadgeProps> = ({
  sectionId,
  citation,
  displayLabel,
  onCitationClick,
}) => {
  const label = displayLabel || (citation?.documentTitle ? `${citation.documentTitle} - Sec ${sectionId}` : `Section ${sectionId}`);

  return (
    <button
      onClick={() => onCitationClick(sectionId, citation)}
      className="inline-flex items-center space-x-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 border border-indigo-200/80 px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors shadow-xs mx-1 align-baseline group"
      title={`Click to view source text in ${label}`}
      aria-label={label}
    >
      <Bookmark className="w-3 h-3 text-indigo-600 group-hover:scale-110 transition-transform" />
      <span>{label}</span>
    </button>
  );
};
