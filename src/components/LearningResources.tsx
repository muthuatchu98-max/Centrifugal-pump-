import React from 'react';
import { LABORATORY_SAFETY_RULES } from '../data/educationalContent';

const RESOURCE_TOPICS = [
  {
    title: 'Centrifugal Pump Fundamentals',
    body: 'Centrifugal pumps impart radial velocity via a rotating impeller to create pressure head. Flow rate scales linearly with speed, head scales with speed squared, and power scales with speed cubed.',
  },
  {
    title: 'Pump Classification',
    body: 'Classified by flow direction (radial, mixed, axial), casing design (volute vs diffuser), impeller type (open, semi-open, closed), and staging (single-stage vs multi-stage for high heads).',
  },
  {
    title: 'Pump Priming & Cavitation (NPSH)',
    body: 'Priming removes air so atmospheric pressure on the sump pushes water into the impeller eye. If local suction pressure drops below water vapor pressure, vapor bubbles form and collapse violently (cavitation).',
  },
  {
    title: 'Pump Selection & System Matching',
    body: 'Engineers select a pump whose Best Efficiency Point (BEP) matches the required duty point where the pump H–Q curve intersects the pipeline system resistance curve Hs = Hstatic + KQ².',
  },
  {
    title: 'Common Experimental Errors',
    body: 'Incomplete air bleeding during priming, parallax error on piezometer sight glass, unsteady stopwatch timing before flow stabilizes, air leaks at suction flanges, and confusing shaft power with electrical power.',
  },
  {
    title: 'Characteristic Curves Interpretation',
    body: 'A steep H–Q curve suits systems requiring stable flow against pressure swings; a flat H–Q curve suits variable-demand distribution mains with steady head.',
  },
];

const FORMULA_CARDS = [
  { name: 'Volumetric Discharge', formula: 'Q = V / t', unit: 'm³/s' },
  { name: 'Pipe Flow Velocity', formula: 'V = Q / (πD² / 4)', unit: 'm/s' },
  {
    name: 'Total Pump Head',
    formula: 'H = (Pd−Ps)/(ρg) + (Vd²−Vs²)/(2g) + (Zd−Zs)',
    unit: 'm',
  },
  { name: 'Hydraulic Output Power', formula: 'Ph = ρ · g · Q · H', unit: 'W' },
  { name: 'Shaft Pump Efficiency', formula: 'ηpump = (Ph / Pshaft) × 100', unit: '%' },
  {
    name: 'Overall Wire-to-Water Efficiency',
    formula: 'ηoverall = (Ph / Pelectrical) × 100',
    unit: '%',
  },
  { name: 'Single-Phase Input Power', formula: 'Pelectrical = V · I · PF', unit: 'W' },
  {
    name: 'Affinity Laws (Speed N)',
    formula: 'Q₂/Q₁ = N₂/N₁ · H₂/H₁ = (N₂/N₁)² · P₂/P₁ = (N₂/N₁)³',
    unit: 'Dimensionless ratios',
  },
];

export const LearningResources: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <p className="text-xs font-semibold text-teal-700 mb-1">
          Study Guide &amp; Formula Compendium
        </p>
        <h1 className="text-2xl font-bold text-navy-900 mb-4">
          Learning Resources &amp; Laboratory Safety
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {RESOURCE_TOPICS.map((topic) => (
            <div
              key={topic.title}
              className="bg-slate-50 border border-slate-200 rounded-md p-4"
            >
              <h2 className="text-sm font-bold text-navy-900 mb-1.5">
                {topic.title}
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {topic.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-lg font-bold text-navy-900 mb-4">
          SI Formula Reference Cards
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FORMULA_CARDS.map((card) => (
            <div
              key={card.name}
              className="border border-slate-200 rounded-md p-3.5 flex flex-col justify-between bg-slate-50/70"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-navy-900">{card.name}</span>
                <span className="font-mono text-slate-500">{card.unit}</span>
              </div>
              <p className="font-mono text-xs text-teal-800 font-semibold">
                {card.formula}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-lg font-bold text-navy-900 mb-3">
          Laboratory Safety Precautions
        </h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700">
          {LABORATORY_SAFETY_RULES.map((rule, idx) => (
            <li key={idx} className="leading-relaxed">
              {rule}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
