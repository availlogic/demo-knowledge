import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export const BottomCTA: React.FC = () => {
  return (
    <div className="bg-slate-900 text-white px-4 py-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs md:text-sm">
      <div className="flex items-center space-x-2 text-center sm:text-left">
        <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 hidden sm:block" />
        <p className="text-slate-300">
          <span className="font-semibold text-white">Need a custom AI assistant?</span> We deploy grounded multi-document RAG solutions for enterprise teams.
        </p>
      </div>

      <div className="flex items-center space-x-3 shrink-0">
        <a
          href="https://availlogic.com/book"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3.5 py-1.5 rounded-lg transition-colors shadow-xs"
        >
          <span>Book a Free Consultation</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};
