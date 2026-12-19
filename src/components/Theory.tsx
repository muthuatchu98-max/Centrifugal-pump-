import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { SectionId } from '../types/lab';

interface TheoryProps {
  onNavigate: (section: SectionId) => void;
}

export const Theory: React.FC<TheoryProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      {/* Conceptual Foundations */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-semibold text-teal-700 mb-1">
          Fluid Mechanics &amp; Turbomachinery Principles
        </p>
        <h1 className="text-2xl font-bold text-navy-900 mb-4">
          Theory &amp; Governing Equations
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-slate-700">
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <h2 className="font-semibold text-navy-900 mb-1.5">Centrifugal Action &amp; Impeller</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Rotating impeller vanes impart outward radial acceleration and whirl velocity to the liquid. The pressure rise stems from forced-vortex centrifugal head and kinetic energy diffusion.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <h2 className="font-semibold text-navy-900 mb-1.5">Volute Casing &amp; Suction/Delivery</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              The spiral volute collects discharge around the impeller and expands its flow area toward the outlet, converting velocity head into static delivery pressure while suction draws water above sump level.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <h2 className="font-semibold text-navy-900 mb-1.5">Pump Priming</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Head produced in meters is independent of density, meaning ΔP = ρgH scales directly with fluid density. Filling the casing with water displaces air so sufficient vacuum develops to lift sump water.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <h2 className="font-semibold text-navy-900 mb-1.5">Total Manometric Head &amp; Discharge</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Total head H is the net mechanical energy per unit weight imparted to the fluid across suction and delivery flanges. Discharge Q is the volume rate passing through the delivery pipe per second.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <h2 className="font-semibold text-navy-900 mb-1.5">Hydraulic vs Input Power</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              Hydraulic power (Ph) is useful fluid power delivered to water. Shaft input power (Pshaft) drives the impeller, while electrical power (Pelectrical) additionally accounts for drive motor efficiency.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
            <h2 className="font-semibold text-navy-900 mb-1.5">Best Efficiency Point (BEP)</h2>
            <p className="text-xs leading-relaxed text-slate-600">
              The operating discharge where pump efficiency peaks because shock losses at blade entry and recirculation losses are minimized. Pumps should be sized to operate near BEP.
            </p>
          </div>
        </div>
      </section>

      {/* Governing Equations */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <h2 className="text-lg font-bold text-navy-900">
          Governing Engineering Equations (SI Units)
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* A. Discharge */}
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              A. Volumetric Discharge (Q)
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono text-sm text-navy-900 mb-2">
              Q = V / t
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Where <strong>V</strong> = collected water volume (m³, 1000 L = 1 m³) and <strong>t</strong> = collection time (s). Units: <strong>m³/s</strong> (or L/s).
            </p>
          </div>

          {/* C. Pipe Velocity */}
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              B. Suction &amp; Delivery Pipe Velocity (V)
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono text-sm text-navy-900 mb-2">
              V = Q / A &nbsp;&nbsp;where&nbsp;&nbsp; A = πD² / 4
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Where <strong>D</strong> is pipe internal diameter (m): suction D<sub>s</sub> = 0.065 m, delivery D<sub>d</sub> = 0.050 m. Units: <strong>m/s</strong>.
            </p>
          </div>

          {/* B. Total Pump Head */}
          <div className="border border-slate-200 rounded-lg p-4 lg:col-span-2">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              C. Total Pump Head (H)
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2.5 font-mono text-sm text-navy-900 mb-2">
              H = (P<sub>d</sub> − P<sub>s</sub>) / (ρg) + (V<sub>d</sub>² − V<sub>s</sub>²) / (2g) + (Z<sub>d</sub> − Z<sub>s</sub>)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600 leading-relaxed">
              <div>
                <p>
                  <strong>P<sub>d</sub></strong> = Delivery gauge pressure (Pa), <strong>P<sub>s</sub></strong> = Suction gauge pressure (Pa, negative for vacuum), <strong>ρ</strong> = water density (kg/m³), <strong>g</strong> = 9.81 m/s², <strong>V<sub>d</sub>, V<sub>s</sub></strong> = delivery &amp; suction pipe velocities (m/s), <strong>Z<sub>d</sub> − Z<sub>s</sub></strong> = gauge elevation difference (m).
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded p-3">
                <p className="font-semibold text-navy-900 mb-1">
                  Simplified Pressure-Head Approximation
                </p>
                <p className="font-mono text-xs text-navy-800 mb-1">
                  H ≈ (P<sub>d</sub> − P<sub>s</sub>) / (ρg)
                </p>
                <p>
                  Valid only when suction and delivery gauges sit at equal elevation (Z<sub>d</sub> ≈ Z<sub>s</sub>) and pipe diameters are identical (V<sub>d</sub> ≈ V<sub>s</sub>). This laboratory applies the <strong>full equation</strong> since D<sub>s</sub> ≠ D<sub>d</sub> and Z<sub>d</sub> ≠ Z<sub>s</sub>.
                </p>
              </div>
            </div>
          </div>

          {/* D. Hydraulic Output Power */}
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              D. Hydraulic Output Power (P<sub>h</sub>)
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono text-sm text-navy-900 mb-2">
              P<sub>h</sub> = ρ · g · Q · H
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Useful fluid power transferred to water. With ρ in kg/m³, g in m/s², Q in m³/s, and H in m, P<sub>h</sub> is directly in <strong>Watts (W)</strong>.
            </p>
          </div>

          {/* E. Pump Efficiency vs Overall Efficiency */}
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              E. Shaft Efficiency vs Overall Efficiency
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono text-xs text-navy-900 mb-2 space-y-1">
              <div>η<sub>pump</sub> = (P<sub>h</sub> / P<sub>shaft</sub>) × 100%</div>
              <div>η<sub>overall</sub> = (P<sub>h</sub> / P<sub>electrical</sub>) × 100%</div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Shaft efficiency excludes motor losses. When wattmeter electrical power P<sub>electrical</sub> is measured instead of shaft torque, the computed ratio must be labeled as <strong>overall wire-to-water efficiency</strong>.
            </p>
          </div>

          {/* F. Electrical Input Power */}
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              F. Single-Phase Electrical Input Power
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono text-sm text-navy-900 mb-2">
              P<sub>electrical</sub> = V · I · PF
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Where <strong>V</strong> = RMS voltage (V), <strong>I</strong> = line current (A), and <strong>PF</strong> = power factor. When a calibrated digital wattmeter is available, measured wattmeter power is preferred over assumed PF estimates.
            </p>
          </div>

          {/* G. Pump Affinity Laws */}
          <div className="border border-slate-200 rounded-lg p-4">
            <h3 className="text-sm font-bold text-navy-900 mb-2">
              G. Pump Affinity Laws (Speed Scaling)
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded px-3 py-2 font-mono text-xs text-navy-900 mb-2 space-y-0.5">
              <div>Q₂ / Q₁ = N₂ / N₁</div>
              <div>H₂ / H₁ = (N₂ / N₁)²</div>
              <div>P₂ / P₁ = (N₂ / N₁)³</div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Assumptions &amp; Limitations:</strong> Valid for geometrically similar pumps at dynamically similar operating points with constant impeller diameter and fluid density; neglects minor efficiency variation with Reynolds number and assumes cavitation does not occur at higher speeds.
            </p>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('apparatus')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
          >
            Inspect Test Rig Apparatus
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
