import React from 'react';
import { ChevronRight, Menu, PlayCircle } from 'lucide-react';
import type { SectionId } from '../types/lab';
import { SECTION_TITLES } from './Sidebar';

interface HeaderProps {
  activeSection: SectionId;
  onSelectSection: (id: SectionId) => void;
  onOpenMobileMenu: () => void;
  isRunning: boolean;
  trialCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  onSelectSection,
  onOpenMobileMenu,
  isRunning,
  trialCount,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="flex items-center gap-1.5 text-sm min-w-0" aria-label="Breadcrumb">
          <button
            type="button"
            onClick={() => onSelectSection('dashboard')}
            className="text-slate-500 hover:text-navy-900 font-medium whitespace-nowrap hidden sm:inline"
          >
            Civil &amp; Hydraulics Lab
          </button>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 hidden sm:inline" />
          <span className="font-semibold text-navy-900 truncate">
            {SECTION_TITLES[activeSection]}
          </span>
        </nav>
      </div>

      <div className="flex items-center gap-5 shrink-0">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
          <span>{isRunning ? 'Rig Active' : 'Rig Standby'}</span>
          <span aria-hidden="true">·</span>
          <span>{trialCount} {trialCount === 1 ? 'Trial' : 'Trials'}</span>
        </div>

        {activeSection !== 'simulation' && (
          <button
            type="button"
            onClick={() => onSelectSection('simulation')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
          >
            <PlayCircle className="w-4 h-4 text-teal-400" />
            Open Simulation
          </button>
        )}
      </div>
    </header>
  );
};
