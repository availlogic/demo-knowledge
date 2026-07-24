import React from 'react';
import { HelpCircle, ExternalLink } from 'lucide-react';

interface TopbarProps {
  onOpenHelp: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenHelp }) => {
  return (
    <header className="sticky top-0 z-40 h-14 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between shadow-sm">
      <div className="flex items-center space-x-3">
        <a
          href="https://availlogic.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-2 text-indigo-600 font-bold text-lg hover:opacity-90 transition-opacity"
          aria-label="AvailLogic Home"
        >
          <span className="bg-indigo-600 text-white rounded-md px-2 py-0.5 text-sm font-extrabold tracking-wide">
            AvailLogic
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </a>
        <span className="text-slate-300">|</span>
        <h1 className="text-sm md:text-base font-semibold text-slate-800">
          Knowledge Base Q&A
        </h1>
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={onOpenHelp}
          className="flex items-center space-x-1 text-xs md:text-sm font-medium text-slate-600 hover:text-indigo-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="Help & Info"
        >
          <HelpCircle className="w-4 h-4 text-slate-500" />
          <span className="hidden sm:inline">About Demo</span>
        </button>
      </div>
    </header>
  );
};
