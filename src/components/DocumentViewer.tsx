import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, List, ChevronRight, FileText } from 'lucide-react';
import { Document, TokenOffset } from '../types';
import { DocumentSection } from './DocumentSection';
import { DocumentSelector } from './DocumentSelector';
import { availableDocuments } from '../data/documents';

interface DocumentViewerProps {
  document: Document;
  activeDocumentId: string;
  highlightedSectionId: string | null;
  activeTokenOffsets?: TokenOffset[];
  onSelectDocument: (docId: string) => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  document,
  activeDocumentId,
  highlightedSectionId,
  activeTokenOffsets = [],
  onSelectDocument,
}) => {
  const [isTocOpen, setIsTocOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll effect when highlightedSectionId changes
  useEffect(() => {
    if (!highlightedSectionId) return;

    // Search for element by section ID
    const targetElement =
      window.document.getElementById(`section-${highlightedSectionId}`) ||
      window.document.getElementById(`section-${highlightedSectionId.replace(/\./g, '-')}`);

    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [highlightedSectionId, document.id]);

  const scrollToSection = (sectionId: string) => {
    const targetElement = window.document.getElementById(`section-${sectionId}`);
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
    setIsTocOpen(false);
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 overflow-hidden">
      {/* Top Search Scope Bar */}
      <DocumentSelector
        activeDocumentId={activeDocumentId}
        onSelectDocument={onSelectDocument}
      />

      {/* Multi-Document Switcher Tab Bar when browsing */}
      <div className="bg-stone-100 border-b border-slate-200 px-4 py-1.5 flex items-center space-x-2 overflow-x-auto text-xs">
        <span className="text-slate-500 font-medium text-[11px] whitespace-nowrap">Viewing:</span>
        {availableDocuments.map((doc) => {
          const isActive = document.id === doc.id;
          return (
            <button
              key={doc.id}
              onClick={() => onSelectDocument(doc.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors flex items-center space-x-1 ${
                isActive
                  ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-stone-200/60'
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>{doc.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Table of Contents Accordion Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-600">
        <button
          onClick={() => setIsTocOpen(!isTocOpen)}
          className="flex items-center space-x-1.5 font-semibold text-slate-700 hover:text-indigo-600 transition-colors"
          aria-expanded={isTocOpen}
        >
          <List className="w-4 h-4 text-indigo-600" />
          <span>Table of Contents ({document.sections.length} sections)</span>
          <ChevronRight
            className={`w-3.5 h-3.5 transition-transform ${
              isTocOpen ? 'rotate-90' : ''
            }`}
          />
        </button>
        <span className="text-slate-400 font-mono text-[11px]">
          v{document.version}
        </span>
      </div>

      {/* TOC Drawer */}
      {isTocOpen && (
        <div className="bg-slate-50 border-b border-slate-200 p-3 max-h-48 overflow-y-auto text-xs grid grid-cols-1 md:grid-cols-2 gap-2 shadow-inner">
          {document.sections.map((sec) => (
            <button
              key={sec.id}
              onClick={() => scrollToSection(sec.id)}
              className="text-left py-1 px-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 font-medium truncate text-slate-700 transition-colors"
            >
              <span className="font-semibold text-indigo-600 mr-1.5">
                {sec.id}
              </span>
              {sec.title}
            </button>
          ))}
        </div>
      )}

      {/* Main Document Content Container */}
      <div ref={containerRef} className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 shadow-xs rounded-2xl p-6 md:p-10">
          <div className="border-b border-slate-200 pb-4 mb-6">
            <div className="flex items-center space-x-2 text-indigo-600 text-xs font-semibold uppercase tracking-wider mb-1">
              <BookOpen className="w-4 h-4" />
              <span>Official Document</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-serif text-slate-900">
              {document.title}
            </h2>
            <p className="text-xs md:text-sm text-slate-600 font-sans mt-1">
              {document.description}
            </p>
          </div>

          {/* Render Sections */}
          {document.sections.map((sec) => (
            <DocumentSection
              key={sec.id}
              section={sec}
              isHighlighted={highlightedSectionId === sec.id}
              activeTokenOffsets={highlightedSectionId === sec.id ? activeTokenOffsets : []}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
