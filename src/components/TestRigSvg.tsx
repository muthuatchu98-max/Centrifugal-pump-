import React from 'react';
import type { LiveTelemetry, SimulationState } from '../types/lab';

interface TestRigSvgProps {
  sim: SimulationState;
  telemetry: LiveTelemetry;
  selectedComponentId?: string | null;
  onSelectComponent?: (id: string) => void;
  zoom?: number;
  compact?: boolean;
}

export const TestRigSvg: React.FC<TestRigSvgProps> = ({
  sim,
  telemetry,
  selectedComponentId,
  onSelectComponent,
  zoom = 1,
  compact = false,
}) => {
  const isFlowing = sim.isRunning && sim.isPrimed && sim.suctionValveOpen && sim.deliveryValvePct > 0 && telemetry.dischargeLps > 0.05;
  const isSpinning = sim.isRunning && sim.isPrimed;

  // Map speed (1000-3000 RPM) to impeller rotation duration (0.28s - 1.1s)
  const impellerDuration = isSpinning
    ? `${Math.max(0.25, 1400 / Math.max(600, sim.speedRpm)).toFixed(2)}s`
    : '0s';

  // Map discharge (0 - 14 L/s) to flow animation duration
  const flowDuration = isFlowing
    ? `${Math.max(0.32, 3.2 / Math.max(0.5, telemetry.dischargeLps)).toFixed(2)}s`
    : '0s';

  // Gauge needle rotations (-110 deg to +110 deg)
  const vacuumAngle = -110 + Math.min(1, Math.abs(telemetry.suctionPressureKpa) / 80) * 200;
  const deliveryAngle = -110 + Math.min(1, Math.max(0, telemetry.deliveryPressureKpa) / 300) * 220;

  // Measuring tank water level percentage (15% base + collected liters)
  const tankWaterPct = Math.min(92, 14 + (sim.tankCollectedLiters / Math.max(10, sim.tankTargetLiters)) * 74);
  const tankWaterHeight = (tankWaterPct / 100) * 140;
  const tankWaterY = 395 - tankWaterHeight;

  // Delivery valve stem lift (0% closed -> down, 100% open -> up)
  const deliveryValveLift = (sim.deliveryValvePct / 100) * 16;

  const clickableClass = onSelectComponent ? 'cursor-pointer transition-opacity hover:opacity-90' : '';

  const highlightRing = (id: string) =>
    selectedComponentId === id ? 'stroke-teal-500 stroke-[3]' : '';

  return (
    <div className="w-full overflow-x-auto bg-slate-50/70 rounded-lg border border-slate-200">
      <div
        className="mx-auto transition-transform duration-200 origin-center"
        style={{
          transform: `scale(${zoom})`,
          minWidth: compact ? '680px' : '820px',
        }}
      >
        <svg
          viewBox="0 0 960 500"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Interactive Centrifugal Pump Test Rig Engineering Schematic"
        >
          <defs>
            <pattern id="rig-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
            </pattern>
            <linearGradient id="water-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id="metal-navy" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a5f" />
              <stop offset="100%" stopColor="#0f2342" />
            </linearGradient>
            <linearGradient id="motor-body" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <marker id="flow-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0d9488" />
            </marker>
          </defs>

          {/* Engineering Blueprint Grid Backdrop */}
          <rect width="960" height="500" fill="#ffffff" />
          <rect width="960" height="500" fill="url(#rig-grid)" opacity="0.65" />

          {/* Floor / Base Frame */}
          <rect x="40" y="458" width="880" height="12" rx="2" fill="#cbd5e1" />
          <line x1="30" y1="470" x2="930" y2="470" stroke="#94a3b8" strokeWidth="2" />

          {/* 1. WATER STORAGE SUMP */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('sump')}
          >
            <rect
              x="58"
              y="320"
              width="225"
              height="138"
              rx="4"
              fill="#f8fafc"
              stroke="#1e3a5f"
              strokeWidth="2.5"
              className={highlightRing('sump')}
            />
            <rect x="61" y="358" width="219" height="97" fill="url(#water-grad)" />
            <path d="M 61 358 Q 115 352 170 358 T 280 358" fill="none" stroke="#0284c7" strokeWidth="1.5" />
            <text x="170" y="438" textAnchor="middle" className="fill-white text-[11px] font-semibold">
              1. Water Storage Sump
            </text>
            <text x="170" y="346" textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              T = {sim.waterTempC}°C · ρ = {telemetry.waterDensityKgM3.toFixed(1)} kg/m³
            </text>
          </g>

          {/* 15. DRAINAGE ARRANGEMENT (Return Pipe from Measuring Tank to Sump) */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('drain_valve')}
          >
            <path
              d="M 680 412 L 680 434 L 283 434"
              fill="none"
              stroke="#64748b"
              strokeWidth="12"
              strokeLinejoin="round"
              className={highlightRing('drain_valve')}
            />
            <path
              d="M 680 412 L 680 434 L 283 434"
              fill="none"
              stroke={!sim.tankCollecting && isFlowing ? '#38bdf8' : '#e2e8f0'}
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {!sim.tankCollecting && isFlowing && (
              <path
                d="M 680 412 L 680 434 L 290 434"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3"
                className="animate-flow-stream"
                style={{ ['--flow-duration' as string]: flowDuration }}
              />
            )}
            {/* Drain valve symbol */}
            <circle cx="520" cy="434" r="10" fill={sim.tankCollecting ? '#dc2626' : '#0d9488'} stroke="#0f172a" strokeWidth="1.5" />
            <line x1="513" y1="434" x2="527" y2="434" stroke="#ffffff" strokeWidth="2" />
            <text x="520" y="452" textAnchor="middle" className="fill-slate-700 text-[10px] font-medium">
              15. Drain Valve ({sim.tankCollecting ? 'CLOSED' : 'OPEN'})
            </text>
          </g>

          {/* 2. SUCTION PIPE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('suction_pipe')}
          >
            <path
              d="M 135 415 L 135 268 L 350 268"
              fill="none"
              stroke="#334155"
              strokeWidth="18"
              strokeLinejoin="round"
              className={highlightRing('suction_pipe')}
            />
            <path
              d="M 135 415 L 135 268 L 350 268"
              fill="none"
              stroke={sim.isPrimed ? '#bae6fd' : '#e2e8f0'}
              strokeWidth="12"
              strokeLinejoin="round"
            />
            {isFlowing && (
              <path
                d="M 135 410 L 135 268 L 342 268"
                fill="none"
                stroke="#0284c7"
                strokeWidth="4"
                className="animate-flow-stream"
                style={{ ['--flow-duration' as string]: flowDuration }}
                markerMid="url(#flow-arrow)"
              />
            )}
            <text x="200" y="253" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
              2. Suction Pipe (Ø65 mm)
            </text>
          </g>

          {/* 3. SUCTION STRAINER & FOOT VALVE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('suction_strainer')}
          >
            <rect
              x="120"
              y="404"
              width="30"
              height="26"
              rx="4"
              fill="#0f2342"
              stroke="#ffffff"
              strokeWidth="1.5"
              className={highlightRing('suction_strainer')}
            />
            <line x1="125" y1="411" x2="145" y2="411" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="125" y1="417" x2="145" y2="417" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="125" y1="423" x2="145" y2="423" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="160" y="421" className="fill-white text-[10px] font-semibold">
              3. Foot Valve & Strainer
            </text>
          </g>

          {/* 4. SUCTION ISOLATION VALVE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('suction_valve')}
          >
            <polygon
              points="182,256 198,268 182,280"
              fill={sim.suctionValveOpen ? '#0d9488' : '#dc2626'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <polygon
              points="214,256 198,268 214,280"
              fill={sim.suctionValveOpen ? '#0d9488' : '#dc2626'}
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <line x1="198" y1="268" x2="198" y2="240" stroke="#0f172a" strokeWidth="2.5" />
            <rect x="186" y="236" width="24" height="5" rx="2" fill={sim.suctionValveOpen ? '#0d9488' : '#dc2626'} />
            <text x="198" y="298" textAnchor="middle" className="fill-slate-700 text-[10px] font-medium">
              4. Suction Valve ({sim.suctionValveOpen ? 'OPEN' : 'CLOSED'})
            </text>
          </g>

          {/* 5. VACUUM PRESSURE GAUGE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('vacuum_gauge')}
          >
            <line x1="295" y1="268" x2="295" y2="228" stroke="#475569" strokeWidth="3" />
            <circle
              cx="295"
              cy="202"
              r="26"
              fill="#ffffff"
              stroke="#0f2342"
              strokeWidth="2.5"
              className={highlightRing('vacuum_gauge')}
            />
            <path d="M 276 212 A 20 20 0 1 1 314 212" fill="none" stroke="#cbd5e1" strokeWidth="2" />
            <g transform={`translate(295, 202) rotate(${vacuumAngle})`}>
              <line x1="0" y1="3" x2="0" y2="-17" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
            </g>
            <circle cx="295" cy="202" r="3" fill="#0f2342" />
            <text x="295" y="166" textAnchor="middle" className="fill-slate-800 text-[10px] font-semibold">
              5. Vacuum Gauge
            </text>
            <text x="295" y="220" textAnchor="middle" className="fill-slate-700 text-[8.5px] font-mono">
              {telemetry.suctionPressureKpa.toFixed(1)} kPa
            </text>
          </g>

          {/* PUMP-MOTOR PEDESTAL */}
          <rect x="335" y="330" width="215" height="128" rx="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="442" y="352" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
            Rig Base Pedestal
          </text>

          {/* 8. ELECTRIC MOTOR */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('motor')}
          >
            <rect
              x="445"
              y="228"
              width="102"
              height="80"
              rx="6"
              fill="url(#motor-body)"
              stroke="#0f172a"
              strokeWidth="2"
              className={highlightRing('motor')}
            />
            {/* Cooling fins */}
            {[238, 248, 258, 268, 278, 288, 298].map((y) => (
              <line key={y} x1="458" y1={y} x2="534" y2={y} stroke="#475569" strokeWidth="2" />
            ))}
            <rect x="470" y="308" width="52" height="22" fill="#334155" />
            <text x="496" y="218" textAnchor="middle" className="fill-slate-800 text-[10px] font-semibold">
              8. Electric Motor
            </text>
            <text x="496" y="272" textAnchor="middle" className="fill-teal-300 text-[10px] font-mono font-semibold">
              {sim.isRunning && sim.isPrimed ? 'ON' : 'OFF'}
            </text>
          </g>

          {/* 9. MOTOR COUPLING */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('coupling')}
          >
            <rect x="415" y="261" width="30" height="14" fill="#64748b" stroke="#0f172a" strokeWidth="1.2" />
            <rect
              x="424"
              y="255"
              width="12"
              height="26"
              rx="2"
              fill="#94a3b8"
              stroke="#0f172a"
              strokeWidth="1.2"
              className={highlightRing('coupling')}
            />
            <text x="432" y="300" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-medium">
              9. Coupling
            </text>
          </g>

          {/* 6 & 7. CENTRIFUGAL PUMP VOLUTE CASING & ROTATING IMPELLER */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('casing')}
          >
            <circle
              cx="380"
              cy="268"
              r="46"
              fill="url(#metal-navy)"
              stroke="#0f172a"
              strokeWidth="2.5"
              className={highlightRing('casing')}
            />
            {/* Volute discharge throat */}
            <rect x="372" y="205" width="24" height="32" fill="#17335e" stroke="#0f172a" strokeWidth="2" />
            {/* Priming funnel on top of casing */}
            <path d="M 353 230 L 353 212 L 346 202 L 364 202 L 357 212 L 357 230" fill={sim.isPrimed ? '#0d9488' : '#cbd5e1'} stroke="#0f172a" strokeWidth="1.2" />
            <circle
              cx="380"
              cy="268"
              r="34"
              fill={sim.isPrimed ? '#e0f2fe' : '#f1f5f9'}
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <text x="380" y="328" textAnchor="middle" className="fill-slate-800 text-[10px] font-semibold">
              6. Volute Casing
            </text>
          </g>

          {/* 7. ROTATING IMPELLER */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('impeller')}
          >
            <g transform="translate(380, 268)">
              <g
                className={isSpinning ? 'animate-impeller' : ''}
                style={{ ['--impeller-duration' as string]: impellerDuration }}
              >
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <path
                    key={deg}
                    d="M 0 0 Q 12 -14 27 -8"
                    fill="none"
                    stroke="#0f2342"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="8" fill="#0d9488" stroke="#0f2342" strokeWidth="2" />
              </g>
            </g>
            <text x="380" y="341" textAnchor="middle" className="fill-teal-700 text-[9.5px] font-semibold">
              7. Impeller
            </text>
          </g>

          {/* 10. DELIVERY PIPE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('delivery_pipe')}
          >
            <path
              d="M 384 205 L 384 82 L 735 82 L 735 162"
              fill="none"
              stroke="#334155"
              strokeWidth="15"
              strokeLinejoin="round"
              className={highlightRing('delivery_pipe')}
            />
            <path
              d="M 384 205 L 384 82 L 735 82 L 735 162"
              fill="none"
              stroke={isFlowing ? '#bae6fd' : '#e2e8f0'}
              strokeWidth="9"
              strokeLinejoin="round"
            />
            {isFlowing && (
              <path
                d="M 384 205 L 384 82 L 735 82 L 735 162"
                fill="none"
                stroke="#0284c7"
                strokeWidth="3.5"
                className="animate-flow-stream"
                style={{ ['--flow-duration' as string]: flowDuration }}
              />
            )}
            <text x="530" y="67" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
              10. Delivery Pipe (Ø50 mm)
            </text>
          </g>

          {/* 11. DELIVERY PRESSURE GAUGE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('delivery_gauge')}
          >
            <line x1="384" y1="152" x2="424" y2="152" stroke="#475569" strokeWidth="3" />
            <circle
              cx="450"
              cy="152"
              r="26"
              fill="#ffffff"
              stroke="#0f2342"
              strokeWidth="2.5"
              className={highlightRing('delivery_gauge')}
            />
            <path d="M 431 162 A 20 20 0 1 1 469 162" fill="none" stroke="#cbd5e1" strokeWidth="2" />
            <g transform={`translate(450, 152) rotate(${deliveryAngle})`}>
              <line x1="0" y1="3" x2="0" y2="-17" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" />
            </g>
            <circle cx="450" cy="152" r="3" fill="#0f2342" />
            <text x="450" y="118" textAnchor="middle" className="fill-slate-800 text-[10px] font-semibold">
              11. Delivery Gauge
            </text>
            <text x="450" y="170" textAnchor="middle" className="fill-slate-700 text-[8.5px] font-mono">
              {telemetry.deliveryPressureKpa.toFixed(1)} kPa
            </text>
          </g>

          {/* 12. DELIVERY CONTROL VALVE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('delivery_valve')}
          >
            <polygon points="535,71 550,82 535,93" fill="#0f2342" stroke="#0f172a" strokeWidth="1.2" />
            <polygon points="565,71 550,82 565,93" fill="#0f2342" stroke="#0f172a" strokeWidth="1.2" />
            <line
              x1="550"
              y1="82"
              x2="550"
              y2={58 - deliveryValveLift * 0.5}
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            <rect
              x="538"
              y={53 - deliveryValveLift * 0.5}
              width="24"
              height="6"
              rx="2"
              fill="#0d9488"
              className={highlightRing('delivery_valve')}
            />
            <text x="550" y="110" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
              12. Delivery Valve ({sim.deliveryValvePct}%)
            </text>
          </g>

          {/* 13. FLOW MEASURING DEVICE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('flow_sensor')}
          >
            <rect
              x="622"
              y="70"
              width="48"
              height="24"
              rx="3"
              fill="#0f2342"
              stroke="#14b8a6"
              strokeWidth="1.8"
              className={highlightRing('flow_sensor')}
            />
            <text x="646" y="86" textAnchor="middle" className="fill-teal-300 text-[9.5px] font-mono font-semibold">
              {telemetry.dischargeLps.toFixed(2)} L/s
            </text>
            <text x="646" y="110" textAnchor="middle" className="fill-slate-700 text-[10px] font-medium">
              13. Flow Meter
            </text>
          </g>

          {/* Falling water jet into measuring tank */}
          {isFlowing && (
            <path
              d="M 735 164 L 735 280"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="6"
              strokeDasharray="6 4"
              className="animate-flow-stream"
              style={{ ['--flow-duration' as string]: flowDuration }}
            />
          )}

          {/* 14. MEASURING TANK */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('measuring_tank')}
          >
            <rect
              x="655"
              y="220"
              width="190"
              height="192"
              rx="4"
              fill="#f8fafc"
              stroke="#1e3a5f"
              strokeWidth="2.5"
              className={highlightRing('measuring_tank')}
            />
            <rect
              x="658"
              y={tankWaterY}
              width="184"
              height={tankWaterHeight + 14}
              fill="url(#water-grad)"
            />
            {/* Sight glass / Piezometer tube on right */}
            <rect x="855" y="232" width="12" height="168" rx="2" fill="#f1f5f9" stroke="#334155" strokeWidth="1.5" />
            <rect
              x="857"
              y={tankWaterY}
              width="8"
              height={Math.max(4, 398 - tankWaterY)}
              fill="#0284c7"
            />
            {[250, 290, 330, 370].map((y) => (
              <line key={y} x1="855" y1={y} x2="867" y2={y} stroke="#475569" strokeWidth="1" />
            ))}
            <text x="750" y="210" textAnchor="middle" className="fill-slate-800 text-[10px] font-semibold">
              14. Measuring Tank (A = 0.25 m²)
            </text>
            <text x="750" y="242" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono">
              Vol: {sim.tankCollectedLiters.toFixed(1)} L · t: {sim.tankElapsedSec.toFixed(1)} s
            </text>
          </g>

          {/* 16 & 17. TACHOMETER & ELECTRICAL CONSOLE */}
          <g
            className={clickableClass}
            onClick={() => onSelectComponent?.('electrical_panel')}
          >
            <rect
              x="578"
              y="212"
              width="58"
              height="96"
              rx="4"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="2"
              className={highlightRing('electrical_panel')}
            />
            <text x="607" y="229" textAnchor="middle" className="fill-slate-300 text-[8.5px] font-semibold">
              CONSOLE
            </text>
            <rect x="584" y="236" width="46" height="22" rx="2" fill="#022c22" />
            <text x="607" y="250" textAnchor="middle" className="fill-teal-300 text-[9px] font-mono">
              {sim.isRunning && sim.isPrimed ? `${sim.speedRpm}` : '0'} RPM
            </text>
            <rect x="584" y="264" width="46" height="22" rx="2" fill="#0a1628" />
            <text x="607" y="278" textAnchor="middle" className="fill-sky-300 text-[9px] font-mono">
              {telemetry.electricalPowerW.toFixed(0)} W
            </text>
            <text x="607" y="324" textAnchor="middle" className="fill-slate-700 text-[9.5px] font-medium">
              16–17. Tach & Wattmeter
            </text>
          </g>

          {/* Wire from Console to Motor */}
          <path d="M 578 260 L 547 260" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="4 2" />
        </svg>
      </div>
    </div>
  );
};
