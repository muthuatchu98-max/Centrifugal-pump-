import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ObservationRow, PumpDesignConfig, SectionId } from '../types/lab';
import {
  computeResultsSummary,
  generateSimulatedSampleObservations,
} from '../utils/hydraulicCalculations';

interface CharacteristicCurvesProps {
  observations: ObservationRow[];
  design: PumpDesignConfig;
  onNavigate: (section: SectionId) => void;
  compactPrintMode?: boolean;
}

type CurveTab = 'all' | 'head' | 'power' | 'efficiency' | 'combined';

export const CharacteristicCurves: React.FC<CharacteristicCurvesProps> = ({
  observations,
  design,
  onNavigate,
  compactPrintMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<CurveTab>('all');
  const [previewSampleData, setPreviewSampleData] = useState<boolean>(false);

  const usingSampleData = observations.length === 0 && previewSampleData;

  const activeDataset = useMemo(() => {
    const source = usingSampleData
      ? generateSimulatedSampleObservations(design)
      : observations;
    return [...source]
      .sort((a, b) => a.dischargeM3s - b.dischargeM3s)
      .map((r) => ({
        trial: `#${r.trialNumber}`,
        dischargeM3s: Number(r.dischargeM3s.toFixed(5)),
        totalHeadM: Number(r.totalHeadM.toFixed(2)),
        inputPowerW: Number(r.inputPowerW.toFixed(1)),
        efficiencyPct: Number(r.efficiencyPct.toFixed(2)),
      }));
  }, [observations, usingSampleData, design]);

  const summary = useMemo(
    () =>
      computeResultsSummary(
        usingSampleData ? generateSimulatedSampleObservations(design) : observations
      ),
    [observations, usingSampleData, design]
  );

  if (observations.length === 0 && !previewSampleData && !compactPrintMode) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">
          Pump Characteristic Curves
        </h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          No experimental observations have been recorded yet. Characteristic graphs plot directly from your recorded trials in the Observation Table.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('simulation')}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800"
          >
            Run Virtual Simulation
          </button>
          <button
            type="button"
            onClick={() => setPreviewSampleData(true)}
            className="px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Preview with Simulated Sample Data
          </button>
        </div>
      </div>
    );
  }

  const showGraph = (key: CurveTab) =>
    compactPrintMode || activeTab === 'all' || activeTab === key;

  return (
    <div className="space-y-6">
      {!compactPrintMode && (
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-teal-700">
                {usingSampleData
                  ? 'SIMULATED SAMPLE DATA (Preview Only)'
                  : `Plotted from ${observations.length} Recorded Experimental Trials`}
              </p>
              <h1 className="text-2xl font-bold text-navy-900">
                Centrifugal Pump Characteristic Curves
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {observations.length === 0 && previewSampleData && (
                <button
                  type="button"
                  onClick={() => setPreviewSampleData(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded border border-amber-300 bg-amber-50 text-amber-900"
                >
                  Exit Sample Preview
                </button>
              )}
              <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-md">
                {(
                  [
                    ['all', 'All 4 Curves'],
                    ['head', 'Head vs Q'],
                    ['power', 'Power vs Q'],
                    ['efficiency', 'Efficiency vs Q'],
                    ['combined', 'Combined Curves'],
                  ] as Array<[CurveTab, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                      activeTab === id
                        ? 'bg-white text-navy-900 shadow-xs'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {usingSampleData && (
            <div className="mt-3 bg-amber-50 border border-amber-300 rounded-md px-4 py-2 text-xs text-amber-900 font-semibold">
              SIMULATED SAMPLE DATA: Displayed strictly for visual preview. Record your own trials in the Virtual Pump Simulation to plot actual experimental results.
            </div>
          )}
        </section>
      )}

      {/* BEP Interpretation Banner */}
      {summary.hasData && (
        <section className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h2 className="text-sm font-bold text-navy-900 mb-1">
            Best Efficiency Point (BEP) Identification{' '}
            {usingSampleData ? '— SIMULATED SAMPLE DATA' : ''}
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed">
            Maximum efficiency of{' '}
            <strong className="font-mono tabular-nums text-teal-700">
              {summary.maxEfficiencyPct.toFixed(2)}%
            </strong>{' '}
            occurs at{' '}
            <strong className="font-mono tabular-nums">
              Trial #{summary.bepTrialNumber}
            </strong>{' '}
            (Discharge Q ={' '}
            <strong className="font-mono tabular-nums">
              {summary.bepDischargeM3s.toFixed(5)} m³/s
            </strong>
            , Head H ={' '}
            <strong className="font-mono tabular-nums">
              {summary.bepHeadM.toFixed(2)} m
            </strong>
            , Input Power ={' '}
            <strong className="font-mono tabular-nums">
              {summary.bepInputPowerW.toFixed(1)} W
            </strong>
            ). At BEP, entry shock and recirculation losses are minimized, yielding peak hydraulic energy transfer and lowest radial bearing stress.
          </p>
        </section>
      )}

      {/* Graphs Grid */}
      <div
        className={`grid gap-5 ${
          activeTab === 'all' || compactPrintMode
            ? 'grid-cols-1 lg:grid-cols-2'
            : 'grid-cols-1'
        }`}
      >
        {/* Graph 1: Head vs Discharge */}
        {showGraph('head') && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-navy-900 mb-1">
              1. Total Head vs Discharge (H–Q Curve)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {usingSampleData ? 'SIMULATED SAMPLE DATA · ' : ''}X: Discharge (m³/s) · Y: Total Head (m)
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeDataset} margin={{ top: 10, right: 20, left: 6, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dischargeM3s"
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Discharge Q (m³/s)', position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Total Head H (m)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#334155' }}
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value ?? 0).toFixed(2)} m`, 'Total Head']}
                    labelFormatter={(q) => `Q = ${Number(q).toFixed(5)} m³/s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line
                    type="monotone"
                    dataKey="totalHeadM"
                    name="Total Head (m)"
                    stroke="#0f2342"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0f2342', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Graph 2: Input Power vs Discharge */}
        {showGraph('power') && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-navy-900 mb-1">
              2. Input Power vs Discharge (P–Q Curve)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {usingSampleData ? 'SIMULATED SAMPLE DATA · ' : ''}X: Discharge (m³/s) · Y: Input Power (W)
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeDataset} margin={{ top: 10, right: 20, left: 6, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dischargeM3s"
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Discharge Q (m³/s)', position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Input Power (W)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#334155' }}
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value ?? 0).toFixed(1)} W`, 'Input Power']}
                    labelFormatter={(q) => `Q = ${Number(q).toFixed(5)} m³/s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line
                    type="monotone"
                    dataKey="inputPowerW"
                    name="Input Power (W)"
                    stroke="#d97706"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#d97706', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Graph 3: Efficiency vs Discharge */}
        {showGraph('efficiency') && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-navy-900 mb-1">
              3. Efficiency vs Discharge (η–Q Curve)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {usingSampleData ? 'SIMULATED SAMPLE DATA · ' : ''}X: Discharge (m³/s) · Y: Efficiency (%)
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeDataset} margin={{ top: 10, right: 20, left: 6, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dischargeM3s"
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Discharge Q (m³/s)', position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Efficiency (%)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#334155' }}
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value ?? 0).toFixed(2)}%`, 'Efficiency']}
                    labelFormatter={(q) => `Q = ${Number(q).toFixed(5)} m³/s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line
                    type="monotone"
                    dataKey="efficiencyPct"
                    name="Efficiency (%)"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#0d9488', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />
                  {summary.hasData && (
                    <ReferenceDot
                      x={Number(summary.bepDischargeM3s.toFixed(5))}
                      y={Number(summary.maxEfficiencyPct.toFixed(2))}
                      r={6}
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth={2}
                      label={{ value: 'BEP', position: 'top', fontSize: 10, fill: '#dc2626' }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Graph 4: Combined Pump Performance Curves */}
        {showGraph('combined') && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 print-break-inside-avoid">
            <h3 className="text-sm font-bold text-navy-900 mb-1">
              4. Combined Pump Performance Curves (H, P, η vs Q)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              {usingSampleData ? 'SIMULATED SAMPLE DATA · ' : ''}Dual-axis overlay of Head (m), Efficiency (%), and Input Power (W)
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeDataset} margin={{ top: 10, right: 20, left: 6, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dischargeM3s"
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 10, fill: '#475569' }}
                    label={{ value: 'Discharge Q (m³/s)', position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    yAxisId="headEff"
                    tick={{ fontSize: 10, fill: '#0f2342' }}
                    label={{ value: 'Head (m) / Eff (%)', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#0f2342' }}
                  />
                  <YAxis
                    yAxisId="power"
                    orientation="right"
                    tick={{ fontSize: 10, fill: '#d97706' }}
                    label={{ value: 'Input Power (W)', angle: 90, position: 'insideRight', fontSize: 10, fill: '#d97706' }}
                  />
                  <Tooltip
                    labelFormatter={(q) => `Q = ${Number(q).toFixed(5)} m³/s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line
                    yAxisId="headEff"
                    type="monotone"
                    dataKey="totalHeadM"
                    name="Total Head (m)"
                    stroke="#0f2342"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="headEff"
                    type="monotone"
                    dataKey="efficiencyPct"
                    name="Efficiency (%)"
                    stroke="#0d9488"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="power"
                    type="monotone"
                    dataKey="inputPowerW"
                    name="Input Power (W)"
                    stroke="#d97706"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
