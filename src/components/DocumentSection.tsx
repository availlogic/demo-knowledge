import React from 'react';
import { Section, TokenOffset } from '../types';

interface DocumentSectionProps {
  section: Section;
  isHighlighted: boolean;
  activeTokenOffsets?: TokenOffset[];
}

export const DocumentSection: React.FC<DocumentSectionProps> = ({
  section,
  isHighlighted,
  activeTokenOffsets = [],
}) => {
  const elementId = `section-${section.id}`;

  // Helper function to render text with token-level yellow highlights
  const renderHighlightedContent = () => {
    if (!activeTokenOffsets || activeTokenOffsets.length === 0 || !isHighlighted) {
      return section.content;
    }

    const text = section.content;
    const sortedOffsets = [...activeTokenOffsets].sort((a, b) => a.start - b.start);
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;

    sortedOffsets.forEach((offset, idx) => {
      // Add unhighlighted text before match
      if (offset.start > lastIndex) {
        elements.push(text.slice(lastIndex, offset.start));
      }

      // Add highlighted token
      const termText = text.slice(offset.start, offset.end) || offset.term;
      elements.push(
        <mark key={`token-${idx}-${offset.start}`} className="token-highlighted">
          {termText}
        </mark>
      );

      lastIndex = Math.max(lastIndex, offset.end);
    });

    // Add remaining text
    if (lastIndex < text.length) {
      elements.push(text.slice(lastIndex));
    }

    return elements;
  };

  return (
    <div
      id={elementId}
      data-section-id={section.id}
      className={`mb-6 p-3 rounded-lg transition-all duration-300 ${
        isHighlighted ? 'citation-highlighted' : ''
      }`}
    >
      <h3 className="text-base font-bold text-slate-900 mb-2 font-serif flex items-center space-x-2">
        <span className="bg-slate-100 border border-slate-200 text-slate-700 font-sans text-xs px-2 py-0.5 rounded-md font-semibold">
          Section {section.id}
        </span>
        <span>{section.title}</span>
      </h3>
      <p className="text-sm text-slate-700 leading-relaxed font-serif">
        {renderHighlightedContent()}
      </p>
    </div>
  );
};
