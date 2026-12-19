import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { VIVA_QUESTIONS } from '../data/educationalContent';
import type { SectionId } from '../types/lab';

interface VivaSectionProps {
  onNavigate: (section: SectionId) => void;
}

export const VivaSection: React.FC<VivaSectionProps> = ({ onNavigate }) => {
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [topicFilter, setTopicFilter] = useState<string>('All');

  const topics = ['All', ...Array.from(new Set(VIVA_QUESTIONS.map((q) => q.topic)))];

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const visibleQuestions =
    topicFilter === 'All'
      ? VIVA_QUESTIONS
      : VIVA_QUESTIONS.filter((q) => q.topic === topicFilter);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Oral Examination Preparation · 15 Core Questions
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Viva Voce Questions &amp; Answers
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRevealedIds(VIVA_QUESTIONS.map((q) => q.id))}
              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Reveal All
            </button>
            <button
              type="button"
              onClick={() => setRevealedIds([])}
              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Hide All
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setTopicFilter(topic)}
              className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
                topicFilter === topic
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-3">
        {visibleQuestions.map((q) => {
          const isOpen = revealedIds.includes(q.id);
          return (
            <section
              key={q.id}
              className="bg-white border border-slate-200 rounded-lg p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 font-medium">
                    Question {q.id} · {q.topic}
                  </p>
                  <h2 className="text-sm sm:text-base font-semibold text-navy-900">
                    {q.question}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => toggleReveal(q.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isOpen
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-teal-600 text-white hover:bg-teal-700'
                  }`}
                >
                  {isOpen ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      Hide Answer
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      Reveal Answer
                    </>
                  )}
                </button>
              </div>

              {isOpen && (
                <div className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed bg-slate-50/70 rounded p-3.5">
                  {q.answer}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
        >
          Generate Student Lab Report
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
