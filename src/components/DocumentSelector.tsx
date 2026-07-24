import React from 'react';
import { FileText, ChevronDown } from 'lucide-react';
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
    <div className="flex items-center justify-between bg-white px-4 py-2.5 border-b border-slate-200">
      <div className="flex items-center space-x-2 text-slate-700 font-medium text-xs md:text-sm">
        <FileText className="w-4 h-4 text-indigo-600" />
        <span>Active Document:</span>
      </div>

      <div className="relative">
        <select
          value={activeDocumentId}
          onChange={(e) => onSelectDocument(e.target.value)}
          className="appearance-none bg-stone-50 border border-slate-300 hover:border-indigo-500 rounded-lg py-1.5 pl-3 pr-8 text-xs md:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-colors"
          aria-label="Select Document Scope"
        >
          {availableDocuments.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.title}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
    </div>
  );
};
