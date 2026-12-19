import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Gauge,
  Play,
  PlusCircle,
  Power,
  RotateCcw,
  Settings2,
  ShieldAlert,
  Square,
} from 'lucide-react';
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
import { LABORATORY_SAFETY_RULES } from '../data/educationalContent';
import type {
  LiveTelemetry,
  ObservationRow,
  PumpDesignConfig,
  SectionId,
  SimulationState,
} from '../types/lab';
import {
  DEFAULT_PUMP_DESIGN,
  generateOperatingCurves,
} from '../utils/hydraulicCalculations';
import { TestRigSvg } from './TestRigSvg';

interface PumpSimulationProps {
  sim: SimulationState;
  design: PumpDesignConfig;
  telemetry: LiveTelemetry;
  observations: ObservationRow[];
  onUpdateSim: (patch: Partial<SimulationState>) => void;
  onUpdateDesign: (patch: Partial<PumpDesignConfig>) => void;
  onRecordTrial: () => void;
  onResetExperiment: () => void;
  onNavigate: (section: SectionId) => void;
}

export const PumpSimulation: React.FC<PumpSimulationProps> = ({
  sim,
  design,
  telemetry,
  observations,
  onUpdateSim,
  onUpdateDesign,
  onRecordTrial,
  onResetExperiment,
  onNavigate,
}) => {
  const [primingInterlockMsg, setPrimingInterlockMsg] = useState<string | null>(null);
  const [showDesignConfig, setShowDesignConfig] = useState(false);
  const [recordFeedback, setRecordFeedback] = useState<string | null>(null);

  const operatingCurves = useMemo(
    () => generateOperatingCurves(sim, design),
    [sim, design]
  );

  const handleTogglePump = () => {
    if (!sim.safetyAcknowledged) {
      setPrimingInterlockMsg(
        'Acknowledge laboratory safety precautions before energizing the pump motor.'
      );
      return;
    }
    if (!sim.isRunning && !sim.isPrimed) {
      setPrimingInterlockMsg(
        'Priming Interlock Active: Complete pump priming to evacuate air from the suction line and volute casing before starting the motor.'
      );
      return;
    }
    setPrimingInterlockMsg(null);
    onUpdateSim({
      isRunning: !sim.isRunning,
      tankCollecting: sim.isRunning ? false : sim.tankCollecting,
    });
  };

  const handleTogglePriming = () => {
    const nextPrimed = !sim.isPrimed;
    setPrimingInterlockMsg(null);
    onUpdateSim({
      isPrimed: nextPrimed,
      isRunning: nextPrimed ? sim.isRunning : false,
      tankCollecting: nextPrimed ? sim.tankCollecting : false,
    });
  };

  const handleStartTank = () => {
    if (!sim.isRunning || !sim.isPrimed || telemetry.dischargeLps <= 0.01) {
      setPrimingInterlockMsg(
        'Start the primed pump with open valves before timing water collection in the measuring tank.'
      );
      return;
    }
    setPrimingInterlockMsg(null);
    onUpdateSim({
      tankCollecting: true,
      tankElapsedSec: 0,
      tankCollectedLiters: 0,
    });
  };

  const handleStopTank = () => {
    onUpdateSim({ tankCollecting: false });
  };

  const handleDrainTank = () => {
    onUpdateSim({
      tankCollecting: false,
      tankElapsedSec: 0,
      tankCollectedLiters: 0,
    });
  };

  const handleCaptureTrial = () => {
    if (!sim.isRunning || !sim.isPrimed) {
      setPrimingInterlockMsg(
        'Start the pump motor before capturing an experimental trial.'
      );
      return;
    }
    onRecordTrial();
    setRecordFeedback(
      `Trial #${observations.length + 1} recorded (${sim.deliveryValvePct}% valve, Q = ${telemetry.dischargeLps.toFixed(2)} L/s).`
    );
    window.setTimeout(() => setRecordFeedback(null), 4000);
  };

  const activeInputPower =
    design.inputPowerMode === 'electrical'
      ? telemetry.electricalPowerW
      : telemetry.shaftPowerW;

  const activeEfficiency =
    design.inputPowerMode === 'electrical'
      ? telemetry.overallEfficiencyPct
      : telemetry.pumpEfficiencyPct;

  return (
    <div className="space-y-5">
      {/* Safety Acknowledgment Gate */}
      {!sim.safetyAcknowledged && (
        <section className="bg-amber-50 border border-amber-300 rounded-lg p-5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0" />
                Laboratory Safety Acknowledgment Required
              </div>
              <p className="text-xs text-amber-900">
                Review and acknowledge standard hydraulic laboratory precautions before operating the virtual pump test rig:
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-amber-950 list-disc pl-5">
                {LABORATORY_SAFETY_RULES.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                setPrimingInterlockMsg(null);
                onUpdateSim({ safetyAcknowledged: true });
              }}
              className="px-4 py-2.5 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 self-start"
            >
              Acknowledge Safety Rules
            </button>
          </div>
        </section>
      )}

      {/* Scientific Model Notice + Status Ribbon */}
      <div className="bg-white border border-slate-200 rounded-lg px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`font-semibold ${
              !sim.isPrimed || !sim.suctionValveOpen || telemetry.cavitationRisk
                ? 'text-amber-700'
                : sim.isRunning
                ? 'text-teal-700'
                : 'text-slate-600'
            }`}
          >
            {sim.isRunning && sim.isPrimed ? '● ' : '○ '}
            {telemetry.statusLabel}
          </span>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <span className="text-slate-500">
            Simplified pump-system mathematical model (illustrative parameters, not CFD)
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
          <span>ρ = {telemetry.waterDensityKgM3.toFixed(1)} kg/m³</span>
          <span>·</span>
          <span>μ = {(telemetry.dynamicViscosityPas * 1000).toFixed(3)} mPa·s</span>
          <span>·</span>
          <span>Trials: {observations.length}</span>
        </div>
      </div>

      {/* Interlock / Feedback Banner */}
      {primingInterlockMsg && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-300 rounded-lg px-4 py-3 flex items-center justify-between gap-3 text-xs text-rose-900"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            <span className="font-medium">{primingInterlockMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setPrimingInterlockMsg(null)}
            className="text-rose-700 font-semibold hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {recordFeedback && (
        <div className="bg-teal-50 border border-teal-300 rounded-lg px-4 py-3 flex items-center justify-between gap-3 text-xs text-teal-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
            <span className="font-medium">{recordFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('observations')}
            className="text-teal-800 font-semibold underline shrink-0"
          >
            View Table
          </button>
        </div>
      )}

      {/* Digital Instrument Telemetry Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Tachometer</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-teal-300">
            {sim.isRunning && sim.isPrimed ? sim.speedRpm : 0}
            <span className="text-[10px] text-slate-400 ml-1">RPM</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Suction Gauge</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-sky-300">
            {telemetry.suctionPressureKpa.toFixed(1)}
            <span className="text-[10px] text-slate-400 ml-1">kPa</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Delivery Gauge</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-sky-300">
            {telemetry.deliveryPressureKpa.toFixed(1)}
            <span className="text-[10px] text-slate-400 ml-1">kPa</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Discharge (Q)</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-teal-300">
            {telemetry.dischargeLps.toFixed(2)}
            <span className="text-[10px] text-slate-400 ml-1">L/s</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Total Head (H)</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-white">
            {telemetry.totalHeadM.toFixed(2)}
            <span className="text-[10px] text-slate-400 ml-1">m</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Hydraulic Power</p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-white">
            {telemetry.hydraulicPowerW.toFixed(0)}
            <span className="text-[10px] text-slate-400 ml-1">W</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
            {design.inputPowerMode === 'electrical' ? 'Elec. Input' : 'Shaft Input'}
          </p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-amber-300">
            {activeInputPower.toFixed(0)}
            <span className="text-[10px] text-slate-400 ml-1">W</span>
          </p>
        </div>

        <div className="bg-navy-950 text-white rounded-lg p-3 border border-navy-800">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">
            {design.inputPowerMode === 'electrical' ? 'Overall Eff.' : 'Pump Eff.'}
          </p>
          <p className="mt-1 text-lg font-bold font-mono tabular-nums text-teal-300">
            {activeEfficiency.toFixed(1)}
            <span className="text-[10px] text-slate-400 ml-1">%</span>
          </p>
        </div>
      </section>

      {/* Main Split Console: Left Control Deck + Right Visual Stage */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Control Panel (4 cols) */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-bold text-navy-900">
              Virtual Pump Control Panel
            </h2>
            <button
              type="button"
              onClick={() => setShowDesignConfig((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-navy-900"
            >
              <Settings2 className="w-3.5 h-3.5" />
              {showDesignConfig ? 'Hide Specs' : 'Pump Specs'}
            </button>
          </div>

          {/* A. Motor ON/OFF & B. Priming Interlock */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleTogglePriming}
              disabled={!sim.safetyAcknowledged}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-3 rounded-md border text-xs font-semibold transition-colors disabled:opacity-50 ${
                sim.isPrimed
                  ? 'bg-teal-50 border-teal-500 text-teal-800'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Droplets className={`w-4 h-4 ${sim.isPrimed ? 'text-teal-600' : 'text-slate-500'}`} />
              <span>{sim.isPrimed ? 'Priming Completed' : 'Prime Pump Casing'}</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePump}
              disabled={!sim.safetyAcknowledged}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-3 rounded-md text-xs font-semibold transition-colors disabled:opacity-50 ${
                sim.isRunning && sim.isPrimed
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-navy-900 text-white hover:bg-navy-800'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{sim.isRunning && sim.isPrimed ? 'Stop Pump Motor' : 'Start Pump Motor'}</span>
            </button>
          </div>

          {/* C. Pump Speed Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="speed-slider" className="font-semibold text-navy-900">
                Pump Speed (N)
              </label>
              <span className="font-mono tabular-nums font-semibold text-navy-900">
                {sim.speedRpm} RPM
              </span>
            </div>
            <input
              id="speed-slider"
              type="range"
              min={1000}
              max={3000}
              step={25}
              value={sim.speedRpm}
              onChange={(e) => onUpdateSim({ speedRpm: Number(e.target.value) })}
              className="w-full accent-navy-900 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>1000 RPM</span>
              <button
                type="button"
                onClick={() => onUpdateSim({ speedRpm: design.nominalSpeedRpm })}
                className="text-teal-700 hover:underline font-sans"
              >
                Nominal ({design.nominalSpeedRpm} RPM)
              </button>
              <span>3000 RPM</span>
            </div>
          </div>

          {/* D. Delivery Control Valve Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="delivery-valve-slider" className="font-semibold text-navy-900">
                Delivery Valve Opening
              </label>
              <span className="font-mono tabular-nums font-semibold text-teal-700">
                {sim.deliveryValvePct}% {sim.deliveryValvePct === 0 ? '(Shut-Off)' : ''}
              </span>
            </div>
            <input
              id="delivery-valve-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={sim.deliveryValvePct}
              onChange={(e) => onUpdateSim({ deliveryValvePct: Number(e.target.value) })}
              className="w-full accent-teal-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>0% (Closed)</span>
              <span>50%</span>
              <span>100% (Full Open)</span>
            </div>
          </div>

          {/* E. Suction Valve & F. Water Temperature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <span className="block text-xs font-semibold text-navy-900 mb-1.5">
                Suction Valve
              </span>
              <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-md">
                <button
                  type="button"
                  onClick={() => onUpdateSim({ suctionValveOpen: true })}
                  className={`py-1.5 text-xs font-semibold rounded transition-colors ${
                    sim.suctionValveOpen
                      ? 'bg-white text-teal-700 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSim({ suctionValveOpen: false })}
                  className={`py-1.5 text-xs font-semibold rounded transition-colors ${
                    !sim.suctionValveOpen
                      ? 'bg-white text-rose-700 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Closed
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="temp-slider" className="font-semibold text-navy-900">
                  Water Temp
                </label>
                <span className="font-mono tabular-nums text-slate-700">
                  {sim.waterTempC}°C
                </span>
              </div>
              <input
                id="temp-slider"
                type="range"
                min={5}
                max={45}
                step={1}
                value={sim.waterTempC}
                onChange={(e) => onUpdateSim({ waterTempC: Number(e.target.value) })}
                className="w-full accent-navy-900 cursor-pointer"
              />
            </div>
          </div>

          {/* G. Volumetric Measuring Tank Controls */}
          <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-navy-900">
                Volumetric Measuring Tank (Q = V / t)
              </h3>
              <select
                aria-label="Target collection volume"
                value={sim.tankTargetLiters}
                onChange={(e) => onUpdateSim({ tankTargetLiters: Number(e.target.value) })}
                className="text-xs font-mono border border-slate-300 rounded px-2 py-1 bg-white"
              >
                <option value={10}>Target: 10 L</option>
                <option value={20}>Target: 20 L</option>
                <option value={30}>Target: 30 L</option>
                <option value={40}>Target: 40 L</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              <div className="bg-white border border-slate-200 rounded px-2.5 py-2">
                <span className="block text-[10px] text-slate-500 font-sans">Collected Volume</span>
                <span className="text-sm font-bold text-navy-900">
                  {sim.tankCollectedLiters.toFixed(2)} L
                </span>
              </div>
              <div className="bg-white border border-slate-200 rounded px-2.5 py-2">
                <span className="block text-[10px] text-slate-500 font-sans">Elapsed Time</span>
                <span className="text-sm font-bold text-navy-900">
                  {sim.tankElapsedSec.toFixed(2)} s
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!sim.tankCollecting ? (
                <button
                  type="button"
                  onClick={handleStartTank}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-teal-600 text-white hover:bg-teal-700 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Collection
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopTank}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-amber-600 text-white hover:bg-amber-700 transition-colors"
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop Timer
                </button>
              )}
              <button
                type="button"
                onClick={handleDrainTank}
                className="px-3 py-2 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Drain Tank
              </button>
            </div>
          </div>

          {/* Primary Data Capture & Reset Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleCaptureTrial}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
            >
              <PlusCircle className="w-4 h-4 text-teal-400" />
              Record Trial #{observations.length + 1} to Observation Table
            </button>

            <button
              type="button"
              onClick={onResetExperiment}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Experiment Rig
            </button>
          </div>
        </div>

        {/* Visual Stage + Live Operating Point Curve (8 cols) */}
        <div className="xl:col-span-8 space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                <Gauge className="w-4 h-4 text-teal-600" />
                Live Hydraulic Test Rig Schematic
              </h2>
              <div className="text-xs font-mono tabular-nums text-slate-500">
                V<sub>s</sub> = {telemetry.suctionVelMs.toFixed(2)} m/s · V<sub>d</sub> = {telemetry.deliveryVelMs.toFixed(2)} m/s · I = {telemetry.currentA.toFixed(2)} A
              </div>
            </div>
            <TestRigSvg sim={sim} telemetry={telemetry} compact />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-bold text-navy-900">
                  Live Pump Curve vs System Curve Operating Point
                </h2>
                <p className="text-xs text-slate-500">
                  Intersection of scaled pump curve H<sub>p</sub>(Q, N) and throttled system resistance H<sub>s</sub>(Q, K)
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-navy-900 font-semibold">
                OP: Q = {telemetry.dischargeLps.toFixed(2)} L/s · H = {telemetry.totalHeadM.toFixed(2)} m
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={operatingCurves} margin={{ top: 10, right: 20, left: 4, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="dischargeLps"
                    type="number"
                    domain={[0, 'dataMax']}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{ value: 'Discharge Q (L/s)', position: 'insideBottom', offset: -10, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569' }}
                    label={{ value: 'Head H (m)', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#334155' }}
                  />
                  <Tooltip
                    formatter={(val, name) => [`${Number(val ?? 0).toFixed(2)} m`, String(name ?? '')]}
                    labelFormatter={(q) => `Q = ${q} L/s`}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line
                    type="monotone"
                    dataKey="pumpHeadM"
                    name="Pump Curve Hp"
                    stroke="#0f2342"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="systemHeadM"
                    name="System Curve Hs"
                    stroke="#0d9488"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                  {sim.isRunning && sim.isPrimed && (
                    <ReferenceDot
                      x={Number(telemetry.dischargeLps.toFixed(2))}
                      y={Number(telemetry.totalHeadM.toFixed(2))}
                      r={6}
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Configurable Illustrative Pump Design Parameters */}
      {showDesignConfig && (
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-900">
                Illustrative Pump &amp; Rig Simulation Parameters
              </h2>
              <p className="text-xs text-slate-500">
                Illustrative mathematical model parameters for educational simulation—not manufacturer-certified pump specifications.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateDesign(DEFAULT_PUMP_DESIGN)}
              className="px-3 py-1.5 text-xs font-medium rounded border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Restore Defaults
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="block">
              <span className="font-medium text-slate-700">Nominal Speed N₀ (RPM)</span>
              <input
                type="number"
                min={800}
                max={3000}
                value={design.nominalSpeedRpm}
                onChange={(e) => onUpdateDesign({ nominalSpeedRpm: Math.max(800, Number(e.target.value)) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Shut-Off Head H₀ (m)</span>
              <input
                type="number"
                min={5}
                max={60}
                step={0.5}
                value={design.shutOffHeadM}
                onChange={(e) => onUpdateDesign({ shutOffHeadM: Math.max(5, Number(e.target.value)) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Curve Coeff a (s²/m⁵)</span>
              <input
                type="number"
                min={10000}
                max={500000}
                step={5000}
                value={design.pumpCurveCoeffA}
                onChange={(e) => onUpdateDesign({ pumpCurveCoeffA: Math.max(1000, Number(e.target.value)) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Static Head H_static (m)</span>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={design.staticHeadM}
                onChange={(e) => onUpdateDesign({ staticHeadM: Math.max(0, Number(e.target.value)) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Nominal Q_BEP (m³/s)</span>
              <input
                type="number"
                min={0.001}
                max={0.05}
                step={0.0005}
                value={design.qBepM3s}
                onChange={(e) => onUpdateDesign({ qBepM3s: Math.max(0.001, Number(e.target.value)) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Max Pump Eff. η_max (%)</span>
              <input
                type="number"
                min={25}
                max={90}
                value={design.maxPumpEfficiencyPct}
                onChange={(e) => onUpdateDesign({ maxPumpEfficiencyPct: Math.min(90, Math.max(25, Number(e.target.value))) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Instrumentation Mode</span>
              <select
                value={design.inputPowerMode}
                onChange={(e) => onUpdateDesign({ inputPowerMode: e.target.value as 'electrical' | 'shaft' })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
              >
                <option value="electrical">Wattmeter Electrical (Overall η)</option>
                <option value="shaft">Shaft Torque Dynamometer (Pump η)</option>
              </select>
            </label>
            <label className="block">
              <span className="font-medium text-slate-700">Motor Efficiency (%)</span>
              <input
                type="number"
                min={50}
                max={96}
                value={design.motorEfficiencyPct}
                onChange={(e) => onUpdateDesign({ motorEfficiencyPct: Math.min(96, Math.max(50, Number(e.target.value))) })}
                className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
              />
            </label>
          </div>
        </section>
      )}
    </div>
  );
};
