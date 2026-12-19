import React, { useState } from 'react';
import { ArrowRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { APPARATUS_COMPONENTS } from '../data/educationalContent';
import type { LiveTelemetry, SectionId, SimulationState } from '../types/lab';
import { TestRigSvg } from './TestRigSvg';

interface ApparatusViewerProps {
  sim: SimulationState;
  telemetry: LiveTelemetry;
  inspectedComponents: string[];
  onInspectComponent: (id: string) => void;
  onNavigate: (section: SectionId) => void;
}

export const ApparatusViewer: React.FC<ApparatusViewerProps> = ({
  sim,
  telemetry,
  inspectedComponents,
  onInspectComponent,
  onNavigate,
}) => {
  const [selectedId, setSelectedId] = useState<string>(APPARATUS_COMPONENTS[0].id);
  const [zoom, setZoom] = useState<number>(1);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onInspectComponent(id);
  };

  const selected =
    APPARATUS_COMPONENTS.find((c) => c.id === selectedId) || APPARATUS_COMPONENTS[0];

  const filteredComponents =
    categoryFilter === 'All'
      ? APPARATUS_COMPONENTS
      : APPARATUS_COMPONENTS.filter((c) => c.category === categoryFilter);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold text-teal-700 mb-0.5">
              Interactive Engineering Schematic · 17 Test Rig Components
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Virtual Centrifugal Pump Test Rig Apparatus
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono tabular-nums text-slate-600 mr-2">
              Inspected: {inspectedComponents.length}/17
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
              className="p-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Zoom out schematic"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-700 w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
              className="p-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Zoom in schematic"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset View
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          Click any numbered component directly on the schematic or select from the component index below to examine its function, working principle, and engineering significance.
        </p>

        <TestRigSvg
          sim={sim}
          telemetry={telemetry}
          selectedComponentId={selectedId}
          onSelectComponent={handleSelect}
          zoom={zoom}
        />
      </section>

      {/* Component Inspector & Catalog */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold text-navy-900">
              Component Directory
            </h2>
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-md">
              {['All', 'Suction & Sump', 'Pump & Drive', 'Delivery & Measurement'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                    categoryFilter === cat
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {cat === 'Delivery & Measurement' ? 'Delivery' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-md">
            {filteredComponents.map((comp) => {
              const isSelected = comp.id === selected.id;
              const isInspected = inspectedComponents.includes(comp.id);
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => handleSelect(comp.id)}
                  className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'bg-navy-900 text-white'
                      : 'bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-medium truncate">
                    <span className="font-mono tabular-nums mr-2 opacity-75">
                      {String(comp.number).padStart(2, '0')}.
                    </span>
                    {comp.name}
                  </span>
                  <span
                    className={`text-[11px] shrink-0 ${
                      isSelected
                        ? 'text-teal-300'
                        : isInspected
                        ? 'text-teal-700 font-medium'
                        : 'text-slate-400'
                    }`}
                  >
                    {isInspected ? 'Viewed' : 'Inspect'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <span className="font-mono tabular-nums font-semibold text-teal-700">
                Component #{selected.number}
              </span>
              <span aria-hidden="true">·</span>
              <span>{selected.category}</span>
            </div>

            <h2 className="text-xl font-bold text-navy-900 mb-4">
              {selected.name}
            </h2>

            <div className="space-y-4 text-sm">
              <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
                <h3 className="text-xs font-semibold text-navy-900 uppercase tracking-wider mb-1">
                  Primary Function
                </h3>
                <p className="text-slate-700 leading-relaxed">
                  {selected.functionDesc}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
                <h3 className="text-xs font-semibold text-navy-900 uppercase tracking-wider mb-1">
                  Working Principle
                </h3>
                <p className="text-slate-700 leading-relaxed">
                  {selected.workingPrinciple}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-md p-4">
                <h3 className="text-xs font-semibold text-navy-900 uppercase tracking-wider mb-1">
                  Engineering Significance
                </h3>
                <p className="text-slate-700 leading-relaxed">
                  {selected.engineeringSignificance}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Inspecting components completes Step 1 (Rig Familiarization) of the procedure.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('procedure')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
            >
              Go to Experimental Procedure
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
