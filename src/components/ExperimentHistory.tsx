import React, { useState } from 'react';
import { BookmarkPlus, FolderOpen, RotateCcw, Trash2 } from 'lucide-react';
import type { SavedExperimentSession } from '../types/lab';

interface ExperimentHistoryProps {
  sessions: SavedExperimentSession[];
  currentTrialCount: number;
  onSaveCurrentSession: (customTitle?: string) => void;
  onLoadSession: (session: SavedExperimentSession) => void;
  onDeleteSession: (id: string) => void;
  onClearAllHistory: () => void;
  onResetCurrentLab: () => void;
}

export const ExperimentHistory: React.FC<ExperimentHistoryProps> = ({
  sessions,
  currentTrialCount,
  onSaveCurrentSession,
  onLoadSession,
  onDeleteSession,
  onClearAllHistory,
  onResetCurrentLab,
}) => {
  const [sessionTitle, setSessionTitle] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCurrentSession(sessionTitle.trim() || undefined);
    setSessionTitle('');
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Browser LocalStorage Experiment Archive
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Experiment History &amp; Data Management
            </h1>
          </div>

          <button
            type="button"
            onClick={onResetCurrentLab}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-rose-300 text-rose-700 hover:bg-rose-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Current Session Data
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-3 pt-2">
          <input
            type="text"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder={`Session label (e.g., 1450 RPM Run · ${currentTrialCount} trials)`}
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 whitespace-nowrap"
          >
            <BookmarkPlus className="w-4 h-4 text-teal-400" />
            Save Current Session
          </button>
        </form>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-navy-900">
            Saved Experiment Records ({sessions.length})
          </h2>
          {sessions.length > 0 && (
            <button
              type="button"
              onClick={onClearAllHistory}
              className="text-xs font-medium text-rose-700 hover:underline"
            >
              Delete All History
            </button>
          )}
        </div>

        {sessions.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-md p-8 text-center text-xs text-slate-600">
            No saved experiment snapshots yet. Save your active trials above or from the Student Lab Report page to revisit them later.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-navy-900">{s.title}</h3>
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    Saved {new Date(s.savedAt).toLocaleString()} · Student:{' '}
                    {s.studentInfo.name || 'Unnamed'} · {s.observations.length} trials · Peak η:{' '}
                    {s.resultsSummary.hasData
                      ? `${s.resultsSummary.maxEfficiencyPct.toFixed(2)}%`
                      : 'N/A'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadSession(s)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-teal-600 text-white hover:bg-teal-700"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Load Session
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(s.id)}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${s.title}`}
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
