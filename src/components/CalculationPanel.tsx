import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type {
  LiveTelemetry,
  ObservationRow,
  PumpDesignConfig,
  SectionId,
} from '../types/lab';
import {
  GRAVITY,
  getPipeArea,
  getWaterDensity,
} from '../utils/hydraulicCalculations';

interface CalculationPanelProps {
  observations: ObservationRow[];
  design: PumpDesignConfig;
  liveTelemetry: LiveTelemetry;
  onNavigate: (section: SectionId) => void;
}

export const CalculationPanel: React.FC<CalculationPanelProps> = ({
  observations,
  design,
  liveTelemetry,
  onNavigate,
}) => {
  const [selectedTrialId, setSelectedTrialId] = useState<string>(
    observations[0]?.id || 'live'
  );

  const selectedRow =
    observations.find((r) => r.id === selectedTrialId) || observations[0] || null;

  // Determine source values (either selected recorded trial or live telemetry)
  const useRecorded = selectedRow !== null && selectedTrialId !== 'live';

  const rho = useRecorded
    ? getWaterDensity(selectedRow.waterTempC || 20)
    : liveTelemetry.waterDensityKgM3;
  const volL = useRecorded ? selectedRow.collectionVolumeL : 20;
  const volM3 = volL / 1000;
  const timeS = useRecorded
    ? selectedRow.collectionTimeS
    : liveTelemetry.dischargeLps > 0
    ? 20 / liveTelemetry.dischargeLps
    : 0;
  const Q = useRecorded ? selectedRow.dischargeM3s : liveTelemetry.dischargeM3s;
  const areaS = getPipeArea(design.suctionPipeDiaM);
  const areaD = getPipeArea(design.deliveryPipeDiaM);
  const Vs = useRecorded ? selectedRow.suctionVelMs : liveTelemetry.suctionVelMs;
  const Vd = useRecorded ? selectedRow.deliveryVelMs : liveTelemetry.deliveryVelMs;
  const psKpa = useRecorded
    ? selectedRow.suctionPressureKpa
    : liveTelemetry.suctionPressureKpa;
  const pdKpa = useRecorded
    ? selectedRow.deliveryPressureKpa
    : liveTelemetry.deliveryPressureKpa;
  const psPa = psKpa * 1000;
  const pdPa = pdKpa * 1000;
  const pressureHeadM = (pdPa - psPa) / (rho * GRAVITY);
  const velHeadDiffM = (Vd * Vd - Vs * Vs) / (2 * GRAVITY);
  const elevDiffM = design.deliveryElevationM - design.suctionElevationM;
  const H = useRecorded ? selectedRow.totalHeadM : liveTelemetry.totalHeadM;
  const Ph = useRecorded ? selectedRow.hydraulicPowerW : liveTelemetry.hydraulicPowerW;

  const inputMode = useRecorded ? selectedRow.inputPowerMode : design.inputPowerMode;
  const inputPowerW = useRecorded
    ? selectedRow.inputPowerW
    : inputMode === 'electrical'
    ? liveTelemetry.electricalPowerW
    : liveTelemetry.shaftPowerW;

  const motorEta = design.motorEfficiencyPct / 100;
  const shaftPowerW =
    inputMode === 'shaft' ? inputPowerW : inputPowerW * motorEta;
  const electricalPowerW =
    inputMode === 'electrical' ? inputPowerW : inputPowerW / motorEta;

  const pumpEffPct =
    shaftPowerW > 0 && Ph > 0 ? Math.min(100, (Ph / shaftPowerW) * 100) : 0;
  const overallEffPct =
    electricalPowerW > 0 && Ph > 0 ? Math.min(100, (Ph / electricalPowerW) * 100) : 0;

  const calcCards = [
    {
      num: '1',
      title: 'Volumetric Discharge (Q)',
      equation: 'Q = V / t',
      inputs: `V = ${volL.toFixed(2)} L = ${volM3.toFixed(4)} m³, t = ${timeS.toFixed(2)} s`,
      substitution:
        timeS > 0 ? `Q = ${volM3.toFixed(4)} / ${timeS.toFixed(2)}` : 'Q = 0 (no active flow)',
      result: `${Q.toFixed(5)} m³/s (${(Q * 1000).toFixed(2)} L/s)`,
      explanation:
        'Measures the volume of water delivered by the pump per unit time into the calibrated volumetric tank.',
    },
    {
      num: '2',
      title: 'Suction Pipe Velocity (Vs)',
      equation: 'Vs = Q / As, where As = πDs² / 4',
      inputs: `Q = ${Q.toFixed(5)} m³/s, Ds = ${design.suctionPipeDiaM.toFixed(3)} m, As = ${areaS.toFixed(5)} m²`,
      substitution: `Vs = ${Q.toFixed(5)} / ${areaS.toFixed(5)}`,
      result: `${Vs.toFixed(3)} m/s`,
      explanation:
        'Average flow velocity entering the suction flange; kept lower than delivery velocity via larger suction pipe diameter to reduce suction head losses.',
    },
    {
      num: '3',
      title: 'Delivery Pipe Velocity (Vd)',
      equation: 'Vd = Q / Ad, where Ad = πDd² / 4',
      inputs: `Q = ${Q.toFixed(5)} m³/s, Dd = ${design.deliveryPipeDiaM.toFixed(3)} m, Ad = ${areaD.toFixed(5)} m²`,
      substitution: `Vd = ${Q.toFixed(5)} / ${areaD.toFixed(5)}`,
      result: `${Vd.toFixed(3)} m/s`,
      explanation:
        'Mean flow velocity exiting the pump into the delivery main; higher than Vs due to smaller delivery pipe diameter.',
    },
    {
      num: '4',
      title: 'Total Pump Head (H)',
      equation: 'H = (Pd − Ps)/(ρg) + (Vd² − Vs²)/(2g) + (Zd − Zs)',
      inputs: `Pd = ${pdPa.toFixed(0)} Pa, Ps = ${psPa.toFixed(0)} Pa, ρ = ${rho.toFixed(1)} kg/m³, g = ${GRAVITY} m/s², ΔZ = ${elevDiffM.toFixed(2)} m`,
      substitution: `H = ${pressureHeadM.toFixed(3)} + (${velHeadDiffM.toFixed(3)}) + ${elevDiffM.toFixed(2)}`,
      result: `${H.toFixed(2)} m`,
      explanation:
        'Total mechanical energy per unit weight imparted by the impeller across suction and delivery gauge sections, including pressure, kinetic, and datum differences.',
    },
    {
      num: '5',
      title: 'Hydraulic Output Power (Ph)',
      equation: 'Ph = ρ · g · Q · H',
      inputs: `ρ = ${rho.toFixed(1)} kg/m³, g = ${GRAVITY} m/s², Q = ${Q.toFixed(5)} m³/s, H = ${H.toFixed(2)} m`,
      substitution: `Ph = ${rho.toFixed(1)} × ${GRAVITY} × ${Q.toFixed(5)} × ${H.toFixed(2)}`,
      result: `${Ph.toFixed(2)} W (${(Ph / 1000).toFixed(3)} kW)`,
      explanation:
        'Net useful fluid power transferred to the water stream by the centrifugal pump.',
    },
    {
      num: '6',
      title:
        inputMode === 'electrical'
          ? 'Electrical Input Power (Pelectrical) & Estimated Shaft Power'
          : 'Mechanical Shaft Input Power (Pshaft)',
      equation:
        inputMode === 'electrical'
          ? 'Pelectrical = Measured Wattmeter (≈ V·I·PF); Pshaft = Pelectrical × ηmotor'
          : 'Pshaft = Measured Shaft Torque Power',
      inputs:
        inputMode === 'electrical'
          ? `Pelectrical = ${electricalPowerW.toFixed(1)} W, ηmotor = ${design.motorEfficiencyPct}%`
          : `Pshaft = ${shaftPowerW.toFixed(1)} W`,
      substitution:
        inputMode === 'electrical'
          ? `Pshaft = ${electricalPowerW.toFixed(1)} × ${(motorEta).toFixed(2)} = ${shaftPowerW.toFixed(1)} W`
          : `Pshaft = ${shaftPowerW.toFixed(1)} W`,
      result:
        inputMode === 'electrical'
          ? `${electricalPowerW.toFixed(1)} W (Electrical) · ${shaftPowerW.toFixed(1)} W (Est. Shaft)`
          : `${shaftPowerW.toFixed(1)} W (Shaft)`,
      explanation:
        'Separates electrical power supplied to the motor terminals from mechanical torque power delivered at the pump shaft.',
    },
    {
      num: '7',
      title: 'Hydraulic Pump Efficiency (ηpump)',
      equation: 'ηpump = (Ph / Pshaft) × 100',
      inputs: `Ph = ${Ph.toFixed(2)} W, Pshaft = ${shaftPowerW.toFixed(2)} W`,
      substitution:
        shaftPowerW > 0
          ? `ηpump = (${Ph.toFixed(2)} / ${shaftPowerW.toFixed(2)}) × 100`
          : 'ηpump = 0%',
      result: `${pumpEffPct.toFixed(2)} %`,
      explanation:
        'Ratio of hydraulic output power to mechanical shaft input power, isolating impeller and volute hydraulic/mechanical losses from motor losses.',
    },
    {
      num: '8',
      title: 'Overall Wire-to-Water Efficiency (ηoverall)',
      equation: 'ηoverall = (Ph / Pelectrical) × 100',
      inputs: `Ph = ${Ph.toFixed(2)} W, Pelectrical = ${electricalPowerW.toFixed(2)} W`,
      substitution:
        electricalPowerW > 0
          ? `ηoverall = (${Ph.toFixed(2)} / ${electricalPowerW.toFixed(2)}) × 100`
          : 'ηoverall = 0%',
      result: `${overallEffPct.toFixed(2)} %`,
      explanation:
        'Combined efficiency of the motor-pump unit from electrical mains input to hydraulic water output.',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Step-by-Step SI Derivations &amp; Numerical Substitutions
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Scientific Calculation Panel
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-700">
              Calculation Source:
              <select
                value={useRecorded ? selectedRow.id : 'live'}
                onChange={(e) => setSelectedTrialId(e.target.value)}
                className="ml-2 px-3 py-1.5 border border-slate-300 rounded-md bg-white text-navy-900 font-mono text-xs"
              >
                {observations.map((row) => (
                  <option key={row.id} value={row.id}>
                    Trial #{row.trialNumber} ({row.speedRpm} RPM, Q={(row.dischargeM3s * 1000).toFixed(2)} L/s)
                  </option>
                ))}
                <option value="live">Live Simulation State</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {calcCards.map((c) => (
          <div
            key={c.num}
            className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-navy-900">
                {c.num}. {c.title}
              </h2>

              <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs font-mono text-navy-900">
                {c.equation}
              </div>

              <div className="space-y-1 text-xs text-slate-600">
                <p>
                  <strong className="text-slate-800">Inputs:</strong>{' '}
                  <span className="font-mono tabular-nums">{c.inputs}</span>
                </p>
                <p>
                  <strong className="text-slate-800">Substitution:</strong>{' '}
                  <span className="font-mono tabular-nums">{c.substitution}</span>
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Final Result</span>
                <span className="text-base font-bold font-mono tabular-nums text-teal-700">
                  {c.result}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{c.explanation}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate('curves')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
        >
          View Characteristic Curves
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
