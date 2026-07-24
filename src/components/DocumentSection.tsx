import React from 'react';
import { Section } from '../types';

interface DocumentSectionProps {
  section: Section;
  isHighlighted: boolean;
}

export const DocumentSection: React.FC<DocumentSectionProps> = ({
  section,
  isHighlighted,
}) => {
  // Support element lookup by section ID (e.g. section-3.2 or section-3-2)
  const elementId = `section-${section.id}`;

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
        {section.content}
      </p>
    </div>
  );
};
