import React from 'react';
import { HelpCircle } from 'lucide-react';
import { quickQuestionsRegistry } from '../data/quickQuestions';

interface QuickQuestionsProps {
  documentId: string;
  onSelectQuestion: (questionText: string) => void;
  disabled?: boolean;
}

export const QuickQuestions: React.FC<QuickQuestionsProps> = ({
  documentId,
  onSelectQuestion,
  disabled = false,
}) => {
  const questions = quickQuestionsRegistry[documentId] || [];

  if (questions.length === 0) return null;

  return (
    <div className="mb-4 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100/80">
      <div className="flex items-center space-x-1.5 text-xs font-semibold text-indigo-900 mb-2">
        <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
        <span>Suggested Quick Questions:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {questions.map((q) => (
          <button
            key={q.id}
            onClick={() => onSelectQuestion(q.text)}
            disabled={disabled}
            className="text-left text-xs font-medium bg-white hover:bg-indigo-50 text-indigo-700 hover:text-indigo-900 border border-indigo-200/80 hover:border-indigo-300 px-3 py-1.5 rounded-lg shadow-sm transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {q.text}
          </button>
        ))}
      </div>
    </div>
  );
};
