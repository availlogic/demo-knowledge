import React from 'react';
import { Layers, FileText } from 'lucide-react';
import { availableDocuments } from '../data/documents';

interface DocumentSelectorProps {
  activeDocumentId: string;
  onSelectDocument: (docId: string) => void;
}

export const DocumentSelector: React.FC<DocumentSelectorProps> = ({
  activeDocumentId,
  onSelectDocument,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 bg-white px-4 py-2.5 border-b border-slate-200">
      <div className="flex items-center space-x-1.5 text-slate-700 font-medium text-xs md:text-sm mr-2">
        <Layers className="w-4 h-4 text-indigo-600" />
        <span>Search Scope:</span>
      </div>

      {/* All Documents Tag */}
      <button
        type="button"
        onClick={() => onSelectDocument('all')}
        className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors flex items-center space-x-1 ${
          activeDocumentId === 'all'
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-stone-100 text-slate-700 border-slate-300 hover:bg-slate-200'
        }`}
      >
        <span>All Documents</span>
        <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-800 font-bold">
          {availableDocuments.length}
        </span>
      </button>

      {/* Individual Document Tags */}
      {availableDocuments.map((doc) => {
        const isSelected = activeDocumentId === doc.id;
        return (
          <button
            key={doc.id}
            type="button"
            onClick={() => onSelectDocument(doc.id)}
            className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-colors flex items-center space-x-1 ${
              isSelected
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-stone-50 text-slate-600 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>{doc.shortTitle}</span>
          </button>
        );
      })}
    </div>
  );
};
