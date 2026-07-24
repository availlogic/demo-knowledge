import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Database, Copy, Check } from 'lucide-react';
import { RetrievedChunkInfo, Citation } from '../types';

interface RAGPanelProps {
  query: string;
  retrievedChunks: RetrievedChunkInfo[];
  citedSections: string[];
  citations?: Citation[];
}

export const RAGPanel: React.FC<RAGPanelProps> = ({
  query,
  retrievedChunks,
  citedSections,
  citations = [],
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div
      className={`bg-slate-900 text-white border-t border-slate-800 transition-all duration-300 flex flex-col z-30 shadow-lg ${
        isOpen ? 'h-72' : 'h-12'
      }`}
    >
      {/* Drawer Toggle Bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 px-4 flex items-center justify-between hover:bg-slate-800/80 transition-colors w-full cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center space-x-3 text-xs md:text-sm font-semibold">
          <Database className="w-4 h-4 text-indigo-400" />
          <span>Inspect RAG Retrieval & Transparency</span>
          {retrievedChunks.length > 0 && (
            <span className="bg-indigo-600/80 text-white text-[11px] font-mono px-2 py-0.5 rounded-full">
              {retrievedChunks.length} Chunks Matched (Hybrid Search)
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <span>{isOpen ? 'Collapse' : 'Expand'}</span>
          {isOpen ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronUp className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Expanded Content Drawer */}
      {isOpen && (
        <div className="flex-1 p-4 overflow-y-auto font-mono text-xs bg-slate-950/60 border-t border-slate-800">
          {query ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4 text-slate-300 text-[11px] pb-2 border-b border-slate-800">
                <div>
                  <span className="text-slate-500">Query:</span> "{query}"
                </div>
                <div>
                  <span className="text-slate-500">Citations:</span>{' '}
                  {citations.length > 0 ? (
                    <span className="text-indigo-400 font-bold">
                      {citations.map((c) => `${c.documentTitle || c.documentId} Sec ${c.sectionId}`).join(' | ')}
                    </span>
                  ) : citedSections.length > 0 ? (
                    <span className="text-indigo-400 font-bold">{citedSections.join(', ')}</span>
                  ) : (
                    <span className="text-amber-400">None (Refusal / Off-Scope)</span>
                  )}
                </div>
              </div>

              {retrievedChunks.length === 0 ? (
                <p className="text-slate-400 italic">
                  No relevant document chunks retrieved above confidence threshold for this query.
                </p>
              ) : (
                <div className="space-y-3">
                  <h4 className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                    Hybrid Retrieval Telemetry (Lexical + Vector + RRF):
                  </h4>
                  {retrievedChunks.map((chunk, idx) => (
                    <div
                      key={chunk.chunkId || idx}
                      className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-slate-300"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-indigo-400 font-bold">
                            {chunk.documentTitle || chunk.documentId || 'Doc'} - Sec {chunk.sectionId}
                          </span>
                          <span className="text-slate-500 text-[10px]">
                            ID: {chunk.chunkId}
                          </span>
                          {chunk.source && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                chunk.source === 'hybrid'
                                  ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                  : chunk.source === 'vector'
                                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                                  : 'bg-blue-950 text-blue-300 border border-blue-800'
                              }`}
                            >
                              {chunk.source === 'hybrid'
                                ? 'Hybrid Match'
                                : chunk.source === 'vector'
                                ? 'Vector Search'
                                : 'Lexical Token Match'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1.5">
                          {chunk.rrfScore !== undefined && (
                            <span className="bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-md text-[10px] font-bold">
                              RRF: {chunk.rrfScore.toFixed(4)}
                            </span>
                          )}
                        </div>
                      </div>

                      {chunk.tokenOffsets && chunk.tokenOffsets.length > 0 && (
                        <div className="text-[10px] text-yellow-400 mb-1">
                          Matched Terms: {chunk.tokenOffsets.map((o) => `"${o.term}" (${o.start}-${o.end})`).join(', ')}
                        </div>
                      )}

                      {chunk.relevanceNote && (
                        <p className="text-slate-400 text-[11px] mb-2 italic">
                          Note: {chunk.relevanceNote}
                        </p>
                      )}

                      {chunk.textSnippet && (
                        <div className="relative bg-slate-950 p-2.5 rounded-md border border-slate-800/80 text-slate-300 text-[11px] leading-relaxed">
                          <p className="pr-16">{chunk.textSnippet}</p>
                          <button
                            onClick={() =>
                              handleCopyText(chunk.textSnippet || '', idx)
                            }
                            className="absolute top-2 right-2 flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded text-[10px] transition-colors"
                          >
                            {copiedIndex === idx ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-500 italic py-4 text-center">
              Execute a Q&A query to inspect RAG chunk retrieval scores and prompt context details.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
