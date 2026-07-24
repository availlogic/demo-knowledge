import React, { useEffect } from 'react';
import { X, ShieldCheck, FileCheck, Search, Zap, ExternalLink } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div
        className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-slate-900 mb-2 font-serif">
          About Knowledge Base Q&A
        </h3>
        <p className="text-xs md:text-sm text-slate-600 mb-6 leading-relaxed">
          This platform is an interactive Retrieval-Augmented Generation (RAG) proof-of-concept demonstrating how enterprise AI delivers verifiable, 100% grounded answers across multi-document repositories.
        </p>

        <div className="space-y-4 mb-6 text-xs md:text-sm text-slate-700">
          <div className="flex items-start space-x-3 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-slate-900 mb-0.5">
                Zero Hallucination Guarantee
              </h4>
              <p className="text-slate-600 text-xs">
                Answers are derived strictly from provided policy chunks. Off-scope queries outside official documentation are declined automatically.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-stone-50 p-3 rounded-xl border border-slate-200">
            <FileCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-slate-900 mb-0.5">
                Synchronous Citation Attribution
              </h4>
              <p className="text-slate-600 text-xs">
                Clicking any inline citation badge <span className="text-indigo-600 font-semibold">[Section X.Y]</span> instantly auto-scrolls the document viewer to the exact section with an amber highlight.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-stone-50 p-3 rounded-xl border border-slate-200">
            <Search className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-slate-900 mb-0.5">
                Multi-Document Scope Selection
              </h4>
              <p className="text-slate-600 text-xs">
                Switch seamlessly between Employee Handbook, IT Security Policy, and Travel & Expense Guidelines using the top dropdown selector.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 bg-stone-50 p-3 rounded-xl border border-slate-200">
            <Zap className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-slate-900 mb-0.5">
                RAG Inspection Drawer
              </h4>
              <p className="text-slate-600 text-xs">
                Technical buyers can expand the bottom telemetry panel to inspect chunk match scores and raw text snippets sent to the LLM.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs md:text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Close
          </button>
          <a
            href="https://availlogic.com/book"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs md:text-sm px-4 py-2 rounded-xl transition-colors shadow-xs"
          >
            <span>Schedule Technical Demo</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
