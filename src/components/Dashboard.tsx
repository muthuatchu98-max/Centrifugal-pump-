import React from 'react';
import { ArrowRight, PlayCircle, RotateCcw } from 'lucide-react';
import type {
  LabResultsSummary,
  LiveTelemetry,
  ProcedureState,
  SectionId,
  SimulationState,
} from '../types/lab';
import { LEARNING_OBJECTIVES } from '../data/educationalContent';
import { TestRigSvg } from './TestRigSvg';

interface DashboardProps {
  sim: SimulationState;
  telemetry: LiveTelemetry;
  procedureState: ProcedureState;
  resultsSummary: LabResultsSummary;
  onStartExperiment: () => void;
  onResumeExperiment: () => void;
  onNavigate: (section: SectionId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  sim,
  telemetry,
  procedureState,
  resultsSummary,
  onStartExperiment,
  onResumeExperiment,
  onNavigate,
}) => {
  const completedCount = procedureState.completedSteps.length;
  const progressPct = Math.round((completedCount / 10) * 100);
  const hasStarted = completedCount > 0 || resultsSummary.trialCount > 0 || sim.safetyAcknowledged;

  const statusText =
    completedCount === 10
      ? 'Completed'
      : hasStarted
      ? `In Progress (Step ${procedureState.currentStep} of 10)`
      : 'Not Started';

  return (
    <div className="space-y-6">
      {/* Institutional Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs font-semibold text-teal-700 tracking-wide">
              Civil and Hydraulics Engineering Virtual Laboratory · Fluid Mechanics &amp; Hydraulic Machines
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight text-balance">
              Characteristics of Centrifugal Pump
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Operate a simulated closed-loop centrifugal pump test rig, perform priming and valve throttling sweeps, measure volumetric discharge and manometric pressures, compute hydraulic and overall efficiencies, plot pump characteristic curves, and generate an academic laboratory report.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartExperiment}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
              >
                <PlayCircle className="w-4 h-4 text-teal-400" />
                Start Experiment
              </button>
              {hasStarted && (
                <button
                  type="button"
                  onClick={onResumeExperiment}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-teal-600 text-white hover:bg-teal-700 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  Resume Experiment
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('theory')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Review Theory
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Status & Metrics Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Experiment Status</p>
          <p className="mt-1.5 text-lg font-bold text-navy-900">{statusText}</p>
          <p className="mt-1 text-xs text-slate-500">
            Guided 10-step laboratory workflow
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Recorded Trials</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-navy-900">
            {resultsSummary.trialCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Minimum 5 required · 8–10 recommended
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Peak Recorded Efficiency</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-teal-700">
            {resultsSummary.hasData ? `${resultsSummary.maxEfficiencyPct.toFixed(2)}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {resultsSummary.hasData
              ? `At Trial #${resultsSummary.bepTrialNumber} (${(resultsSummary.bepDischargeM3s * 1000).toFixed(2)} L/s)`
              : 'Awaiting observation trials'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Completion Progress</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-navy-900">
            {progressPct}%
          </p>
          <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Prominent Test Rig Schematic Preview */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900">
              Centrifugal Pump Test Rig Overview
            </h2>
            <p className="text-xs text-slate-500">
              Closed-loop hydraulic circuit with volumetric measuring tank, vacuum/delivery gauges, and variable-speed drive
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('apparatus')}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 whitespace-nowrap"
          >
            Inspect All 17 Components
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <TestRigSvg
          sim={sim}
          telemetry={telemetry}
          onSelectComponent={() => onNavigate('apparatus')}
          compact
        />
      </section>

      {/* Learning Objectives & Student Instructions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="text-lg font-bold text-navy-900 mb-3">Learning Objectives</h2>
          <ol className="space-y-2 text-sm text-slate-700 list-decimal pl-5">
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <li key={idx} className="leading-relaxed">
                {obj}
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="text-lg font-bold text-navy-900 mb-3">Student Laboratory Instructions</h2>
          <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
            <p>
              <strong className="text-navy-900">1. Preparation:</strong> Study the working principle in{' '}
              <button type="button" onClick={() => onNavigate('introduction')} className="text-teal-700 underline font-medium">
                Experiment Introduction
              </button>{' '}
              and review governing equations in{' '}
              <button type="button" onClick={() => onNavigate('theory')} className="text-teal-700 underline font-medium">
                Theory
              </button>.
            </p>
            <p>
              <strong className="text-navy-900">2. Guided Workflow:</strong> Follow the locked-step{' '}
              <button type="button" onClick={() => onNavigate('procedure')} className="text-teal-700 underline font-medium">
                Experimental Procedure
              </button>{' '}
              starting from rig familiarization and safety acknowledgment through priming and motor startup.
            </p>
            <p>
              <strong className="text-navy-900">3. Data Acquisition:</strong> In{' '}
              <button type="button" onClick={() => onNavigate('simulation')} className="text-teal-700 underline font-medium">
                Virtual Pump Simulation
              </button>, adjust the delivery control valve gradually across 8–10 openings (from near shut-off to 100% open) and record steady-state trials.
            </p>
            <p>
              <strong className="text-navy-900">4. Analysis &amp; Submission:</strong> Verify derived values in{' '}
              <button type="button" onClick={() => onNavigate('calculations')} className="text-teal-700 underline font-medium">
                Calculations
              </button>, identify the Best Efficiency Point on{' '}
              <button type="button" onClick={() => onNavigate('curves')} className="text-teal-700 underline font-medium">
                Characteristic Curves
              </button>, and print your PDF via{' '}
              <button type="button" onClick={() => onNavigate('report')} className="text-teal-700 underline font-medium">
                Student Lab Report
              </button>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
