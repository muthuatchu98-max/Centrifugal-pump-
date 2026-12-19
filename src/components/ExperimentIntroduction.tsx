import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PRACTICAL_APPLICATIONS } from '../data/educationalContent';
import type { SectionId } from '../types/lab';
import { ImpellerCutawaySvg } from './ImpellerCutawaySvg';

interface ExperimentIntroductionProps {
  onNavigate: (section: SectionId) => void;
}

export const ExperimentIntroduction: React.FC<ExperimentIntroductionProps> = ({
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-semibold text-teal-700 mb-1">
          Experiment Overview · Hydraulic Machines
        </p>
        <h1 className="text-2xl font-bold text-navy-900 mb-4">
          Introduction to Centrifugal Pumps
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm text-slate-700 leading-relaxed">
          <div className="space-y-3">
            <p>
              A <strong className="text-navy-900">centrifugal pump</strong> is a rotodynamic hydraulic machine that converts mechanical rotational energy into hydraulic energy through centrifugal action. Unlike positive-displacement pumps that trap and push fixed fluid volumes, a centrifugal pump imparts continuous angular momentum to the liquid.
            </p>
            <p>
              Inside the pump, the <strong className="text-navy-900">rotating impeller</strong> transfers energy directly to the water entering axially at the impeller eye, accelerating it radially outward through backward-curved vanes and raising both its velocity and static pressure.
            </p>
            <p>
              The surrounding <strong className="text-navy-900">volute casing</strong> features a spiral passage of gradually expanding cross-sectional area. As high-velocity water exits the impeller periphery into the volute, the expanding area smoothly decelerates the stream, converting kinetic (velocity) energy into useful static pressure energy at the delivery outlet.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900">
              Energy Conversion Sequence
            </h2>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal pl-5">
              <li>
                <strong>Electrical / Mechanical Input:</strong> Electric motor drives the pump shaft at rotational speed <em>N</em> (RPM).
              </li>
              <li>
                <strong>Suction Inducement:</strong> Centrifugal evacuation at the impeller eye creates negative gauge pressure (vacuum), drawing water from the sump up the suction pipe.
              </li>
              <li>
                <strong>Impeller Acceleration:</strong> Curved impeller vanes accelerate the fluid tangentially and radially outward.
              </li>
              <li>
                <strong>Volute Diffusion:</strong> Volute casing converts exit velocity head into delivery static pressure head <em>H</em>.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <ImpellerCutawaySvg />

      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-lg font-bold text-navy-900 mb-4">
          Practical Civil &amp; Industrial Engineering Applications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PRACTICAL_APPLICATIONS.map((app) => (
            <div
              key={app.title}
              className="bg-slate-50 border border-slate-200 rounded-md p-4"
            >
              <h3 className="text-sm font-semibold text-navy-900 mb-1">
                {app.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {app.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('objectives')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
          >
            Proceed to Objectives
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
