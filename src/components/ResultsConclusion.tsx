import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { LabResultsSummary, SectionId } from '../types/lab';
import { buildSuggestedConclusion } from '../utils/hydraulicCalculations';

interface ResultsConclusionProps {
  summary: LabResultsSummary;
  conclusionText: string;
  onUpdateConclusion: (text: string) => void;
  onNavigate: (section: SectionId) => void;
}

export const ResultsConclusion: React.FC<ResultsConclusionProps> = ({
  summary,
  conclusionText,
  onUpdateConclusion,
  onNavigate,
}) => {
  const handleGenerateSuggested = () => {
    onUpdateConclusion(buildSuggestedConclusion(summary));
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-semibold text-teal-700 mb-1">
          Empirical Performance Summary
        </p>
        <h1 className="text-2xl font-bold text-navy-900 mb-4">
          Results &amp; Engineering Conclusion
        </h1>

        {!summary.hasData ? (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-navy-900">
              No experimental observations are available yet.
            </p>
            <p className="text-xs text-slate-600 max-w-lg mx-auto">
              Results cannot be computed without recorded trials. Complete your test run in the Virtual Pump Simulation to populate experimental metrics.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('simulation')}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800"
            >
              Go to Pump Simulation
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
              <p className="text-xs text-slate-500">Average Pump Speed</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-navy-900">
                {summary.avgSpeedRpm.toFixed(0)} RPM
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
              <p className="text-xs text-slate-500">Maximum Measured Discharge</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-navy-900">
                {summary.maxDischargeM3s.toFixed(5)} m³/s
              </p>
              <p className="text-[11px] font-mono text-slate-500">
                {(summary.maxDischargeM3s * 1000).toFixed(2)} L/s
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
              <p className="text-xs text-slate-500">Maximum Measured Total Head</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-navy-900">
                {summary.maxHeadM.toFixed(2)} m
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
              <p className="text-xs text-slate-500">Maximum Calculated Efficiency</p>
              <p className="mt-1 text-xl font-bold font-mono tabular-nums text-teal-700">
                {summary.maxEfficiencyPct.toFixed(2)}%
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md p-4 sm:col-span-2">
              <p className="text-xs text-slate-500">
                Best Efficiency Point (BEP) Operating Condition
              </p>
              <p className="mt-1 text-sm font-semibold text-navy-900 font-mono tabular-nums">
                Trial #{summary.bepTrialNumber} · N = {summary.bepSpeedRpm.toFixed(0)} RPM · Q ={' '}
                {(summary.bepDischargeM3s * 1000).toFixed(2)} L/s ({summary.bepDischargeM3s.toFixed(5)} m³/s) · H ={' '}
                {summary.bepHeadM.toFixed(2)} m · P_in = {summary.bepInputPowerW.toFixed(1)} W
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Editable Conclusion Editor */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">
              Laboratory Conclusion
            </h2>
            <p className="text-xs text-slate-500">
              Edit your conclusion directly for inclusion in the Student Lab Report, or generate a draft from your recorded trials.
            </p>
          </div>
          <button
            type="button"
            disabled={!summary.hasData}
            onClick={handleGenerateSuggested}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-teal-600 text-teal-700 hover:bg-teal-50 disabled:opacity-45 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Generate Suggested Conclusion
          </button>
        </div>

        <textarea
          rows={6}
          value={conclusionText}
          onChange={(e) => onUpdateConclusion(e.target.value)}
          placeholder="Write your engineering interpretation of the H–Q, P–Q, and η–Q characteristic curves and Best Efficiency Point..."
          className="w-full px-3.5 py-3 text-sm text-slate-800 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 leading-relaxed"
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onNavigate('viva')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
          >
            Proceed to Viva Voce
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
