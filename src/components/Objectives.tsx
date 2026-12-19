import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LEARNING_OBJECTIVES } from '../data/educationalContent';
import type { SectionId } from '../types/lab';

interface ObjectivesProps {
  onNavigate: (section: SectionId) => void;
}

const OBJECTIVE_OUTCOMES = [
  'Describe radial flow energy transfer between impeller vanes and the volute diffuser.',
  'Locate suction, drive, pressure, and volumetric measurement instruments on the rig.',
  'Demonstrate why trapped air prevents suction lift and causes dry-run seal failure.',
  'Observe head drop as discharge increases across progressive delivery valve openings.',
  'Compute Q, V, H, Ph, and input power in strict SI units without unit mismatch.',
  'Distinguish shaft pump efficiency from overall wire-to-water electrical efficiency.',
  'Construct H–Q, P–Q, and η–Q curves from recorded empirical laboratory trials.',
  'Identify BEP discharge and head and explain off-design operating consequences.',
];

export const Objectives: React.FC<ObjectivesProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-semibold text-teal-700 mb-1">
          Curriculum Alignment · Diploma &amp; Undergraduate Civil Engineering
        </p>
        <h1 className="text-2xl font-bold text-navy-900 mb-2">
          Experiment Learning Objectives
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Upon completing the virtual centrifugal pump experiment, students should be able to achieve the following eight engineering competencies:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEARNING_OBJECTIVES.map((objective, idx) => (
            <div
              key={idx}
              className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Objective {idx + 1}: {objective}
                </h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Expected Lab Outcome: {OBJECTIVE_OUTCOMES[idx]}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('theory')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors"
          >
            Continue to Theory &amp; Equations
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
