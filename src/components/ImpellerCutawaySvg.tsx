import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

export const ImpellerCutawaySvg: React.FC = () => {
  const [animating, setAnimating] = useState(true);
  const [speedMode, setSpeedMode] = useState<'normal' | 'high'>('normal');

  const duration = animating ? (speedMode === 'high' ? '0.55s' : '1.1s') : '0s';
  const flowDur = animating ? (speedMode === 'high' ? '0.7s' : '1.3s') : '0s';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Centrifugal Action &amp; Volute Energy Conversion
          </h3>
          <p className="text-xs text-slate-500">
            Axial suction at impeller eye · Radial acceleration via curved vanes · Pressure recovery in volute casing
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSpeedMode((m) => (m === 'normal' ? 'high' : 'normal'))}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            Speed: {speedMode === 'high' ? 'High (2000 RPM)' : 'Nominal (1450 RPM)'}
          </button>
          <button
            type="button"
            onClick={() => setAnimating((a) => !a)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
          >
            {animating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {animating ? 'Pause Flow' : 'Animate Flow'}
          </button>
        </div>
      </div>

      <svg viewBox="0 0 680 340" className="w-full h-auto bg-slate-50 rounded-md border border-slate-200">
        <defs>
          <marker id="cutaway-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0284c7" />
          </marker>
        </defs>

        {/* Volute Casing Spiral Outline */}
        <path
          d="M 330 48 C 445 48 510 120 510 195 C 510 278 440 318 335 318 C 235 318 175 262 175 188 C 175 112 242 74 300 74 L 300 20 L 382 20 L 382 54"
          fill="#e0f2fe"
          stroke="#0f2342"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Volute outer housing */}
        <circle cx="330" cy="192" r="105" fill="#bae6fd" opacity="0.45" />

        {/* Discharge Outlet Channel */}
        <rect x="304" y="18" width="74" height="58" fill="#bae6fd" opacity="0.7" />
        <text x="415" y="34" className="fill-navy-900 text-[12px] font-semibold">
          Delivery Outlet (High Static Pressure)
        </text>

        {/* Animated Spiral Flow in Volute */}
        <path
          d="M 225 190 C 225 255 275 292 340 292 C 425 292 478 242 478 182 C 478 122 415 74 345 74 L 341 20"
          fill="none"
          stroke="#0284c7"
          strokeWidth="3.5"
          className={animating ? 'animate-flow-stream' : ''}
          style={{ ['--flow-duration' as string]: flowDur }}
          markerEnd="url(#cutaway-arrow)"
        />

        {/* Rotating Impeller */}
        <g transform="translate(330, 192)">
          <circle cx="0" cy="0" r="82" fill="#f8fafc" stroke="#1e3a5f" strokeWidth="2.5" opacity="0.88" />
          <g
            className={animating ? 'animate-impeller' : ''}
            style={{ ['--impeller-duration' as string]: duration }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M 18 -6 Q 44 -28 74 -14"
                fill="none"
                stroke="#0f2342"
                strokeWidth="5"
                strokeLinecap="round"
                transform={`rotate(${deg})`}
              />
            ))}
            {/* Radial water particles moving outward */}
            {[0, 90, 180, 270].map((deg) => (
              <path
                key={`p-${deg}`}
                d="M 22 0 Q 48 -14 76 -4"
                fill="none"
                stroke="#0d9488"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
          {/* Impeller Eye */}
          <circle cx="0" cy="0" r="24" fill="#0284c7" stroke="#0f2342" strokeWidth="3" />
          <circle cx="0" cy="0" r="9" fill="#0f2342" />
        </g>

        {/* Left Suction Flow Callout */}
        <path
          d="M 80 192 L 302 192"
          fill="none"
          stroke="#0369a1"
          strokeWidth="4"
          className={animating ? 'animate-flow-stream' : ''}
          style={{ ['--flow-duration' as string]: flowDur }}
          markerEnd="url(#cutaway-arrow)"
        />
        <text x="26" y="176" className="fill-navy-900 text-[12px] font-semibold">
          Suction Entry
        </text>
        <text x="26" y="212" className="fill-slate-600 text-[11px]">
          Low pressure at Impeller Eye
        </text>

        {/* Callout Annotations */}
        <text x="530" y="150" className="fill-navy-900 text-[12px] font-semibold">
          Volute Casing
        </text>
        <text x="530" y="166" className="fill-slate-600 text-[11px]">
          Expanding cross-section
        </text>
        <text x="530" y="181" className="fill-slate-600 text-[11px]">
          converts kinetic energy
        </text>
        <text x="530" y="196" className="fill-slate-600 text-[11px]">
          to static pressure head
        </text>

        <text x="530" y="262" className="fill-teal-700 text-[12px] font-semibold">
          Backward-Curved Vanes
        </text>
        <text x="530" y="278" className="fill-slate-600 text-[11px]">
          Impart centrifugal velocity
        </text>
        <text x="530" y="293" className="fill-slate-600 text-[11px]">
          radially outward
        </text>
      </svg>
    </div>
  );
};
