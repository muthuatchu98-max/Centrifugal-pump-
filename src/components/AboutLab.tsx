import React from 'react';

export const AboutLab: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <p className="text-xs font-semibold text-teal-700">
          Institutional Virtual Laboratory Platform
        </p>
        <h1 className="text-2xl font-bold text-navy-900">
          About the Civil &amp; Hydraulics Engineering Virtual Laboratory
        </h1>
        <p className="text-sm text-slate-700 leading-relaxed">
          This interactive virtual laboratory is designed for Diploma and Undergraduate Civil Engineering students studying Fluid Mechanics and Hydraulic Machines. It replicates the operational workflow, instrumentation, and analytical rigor of a physical centrifugal pump test rig.
        </p>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
        <h2 className="text-lg font-bold text-navy-900">
          Simulation Model &amp; Scientific Assumptions
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          <li>
            <strong>Simplified Mathematical Operating-Point Model:</strong> Flow rate Q and head H are solved analytically at the intersection of an illustrative parabolic pump curve H<sub>p</sub> = H₀(N/N₀)² − a(N₀/N)²Q² and a throttled system resistance curve H<sub>s</sub> = H<sub>static</sub> + KQ². This is a reduced-order hydraulic model rather than a 3D Computational Fluid Dynamics (CFD) solver.
          </li>
          <li>
            <strong>Illustrative Design Parameters:</strong> Default pump specifications (1450 RPM nominal speed, 24.0 m shut-off head, 72% peak hydraulic efficiency) represent a typical laboratory single-stage centrifugal pump for educational instruction and are not manufacturer-certified catalog data.
          </li>
          <li>
            <strong>Consistent SI Thermodynamics &amp; Bernoulli Closure:</strong> Water density ρ and dynamic viscosity μ update continuously with water temperature (5–45°C). Suction and delivery gauge pressures are coupled cleanly to the full Bernoulli head equation including velocity-head and elevation-difference terms.
          </li>
          <li>
            <strong>Client-Side Privacy &amp; Persistence:</strong> All student records, recorded trial tables, and saved experiment snapshots are stored locally in your browser via LocalStorage.
          </li>
        </ul>
      </section>
    </div>
  );
};
