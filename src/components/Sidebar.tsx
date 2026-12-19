import React from 'react';
import {
  Activity,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileText,
  Gauge,
  HelpCircle,
  History,
  Info,
  Layers,
  ListChecks,
  PlayCircle,
  Table2,
  TrendingUp,
  X,
} from 'lucide-react';
import type { SectionId } from '../types/lab';

interface SidebarProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  completedStepsCount: number;
  trialCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: SectionId;
  label: string;
  icon: React.FC<{ className?: string }>;
  group: string;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: Compass, group: 'Overview' },
  { id: 'introduction', label: 'Experiment Introduction', icon: BookOpen, group: 'Overview' },
  { id: 'objectives', label: 'Objectives', icon: ListChecks, group: 'Overview' },
  { id: 'theory', label: 'Theory', icon: Layers, group: 'Preparation' },
  { id: 'apparatus', label: 'Apparatus', icon: Gauge, group: 'Preparation' },
  { id: 'procedure', label: 'Experimental Procedure', icon: ClipboardList, group: 'Preparation' },
  { id: 'simulation', label: 'Virtual Pump Simulation', icon: PlayCircle, group: 'Laboratory' },
  { id: 'observations', label: 'Observation Table', icon: Table2, group: 'Laboratory' },
  { id: 'calculations', label: 'Calculations', icon: Calculator, group: 'Laboratory' },
  { id: 'curves', label: 'Characteristic Curves', icon: TrendingUp, group: 'Analysis' },
  { id: 'results', label: 'Results and Conclusion', icon: CheckCircle2, group: 'Analysis' },
  { id: 'viva', label: 'Viva Voce', icon: HelpCircle, group: 'Assessment' },
  { id: 'report', label: 'Student Lab Report', icon: FileText, group: 'Assessment' },
  { id: 'history', label: 'Experiment History', icon: History, group: 'Records' },
  { id: 'resources', label: 'Learning Resources', icon: Activity, group: 'Reference' },
  { id: 'about', label: 'About Virtual Laboratory', icon: Info, group: 'Reference' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  completedStepsCount,
  trialCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const progressPct = Math.round((completedStepsCount / 10) * 100);

  const content = (
    <div className="flex flex-col h-full bg-navy-950 text-slate-200 w-72 border-r border-navy-800">
      <div className="px-5 py-4 border-b border-navy-800 flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-teal-400 tracking-wide">
            Civil &amp; Hydraulics Lab
          </p>
          <h2 className="text-sm font-semibold text-white leading-snug">
            Centrifugal Pump Rig
          </h2>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-navy-800"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Completion Progress Indicator */}
      <div className="px-5 py-3.5 border-b border-navy-800 bg-navy-900/60">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-300 font-medium">Experiment Progress</span>
          <span className="font-mono tabular-nums text-teal-300 font-semibold">
            {progressPct}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-navy-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-400 font-mono tabular-nums">
          {completedStepsCount}/10 steps · {trialCount} {trialCount === 1 ? 'trial' : 'trials'} recorded
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5" aria-label="Laboratory Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-[13px] rounded-md transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-teal-600 text-white font-semibold'
                  : 'text-slate-300 hover:bg-navy-800/80 hover:text-white font-normal'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0 no-print">{content}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};

export const SECTION_TITLES: Record<SectionId, string> = Object.fromEntries(
  NAV_ITEMS.map((item) => [item.id, item.label])
) as Record<SectionId, string>;
