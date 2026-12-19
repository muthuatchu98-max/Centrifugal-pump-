import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ObservationRow,
  PumpDesignConfig,
  SectionId,
  StudentInfo,
} from '../types/lab';
import { recalculateObservationRow } from '../utils/hydraulicCalculations';
import { exportObservationsToCSV } from '../utils/storageAndExport';

interface ObservationTableProps {
  observations: ObservationRow[];
  design: PumpDesignConfig;
  studentInfo: StudentInfo;
  onAddManualTrial: (row: ObservationRow) => void;
  onUpdateRow: (row: ObservationRow) => void;
  onDeleteRow: (id: string) => void;
  onResetTable: () => void;
  onNavigate: (section: SectionId) => void;
}

interface EditableFields {
  speedRpm: string;
  suctionPressureKpa: string;
  deliveryPressureKpa: string;
  collectionVolumeL: string;
  collectionTimeS: string;
  inputPowerW: string;
}

export const ObservationTable: React.FC<ObservationTableProps> = ({
  observations,
  design,
  studentInfo,
  onAddManualTrial,
  onUpdateRow,
  onDeleteRow,
  onResetTable,
  onNavigate,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<EditableFields | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newForm, setNewForm] = useState<EditableFields>({
    speedRpm: String(design.nominalSpeedRpm),
    suctionPressureKpa: '-24.5',
    deliveryPressureKpa: '135.0',
    collectionVolumeL: '20',
    collectionTimeS: '2.5',
    inputPowerW: '1950',
  });

  const validateFields = (fields: EditableFields): string | null => {
    const speed = Number(fields.speedRpm);
    const ps = Number(fields.suctionPressureKpa);
    const pd = Number(fields.deliveryPressureKpa);
    const vol = Number(fields.collectionVolumeL);
    const time = Number(fields.collectionTimeS);
    const power = Number(fields.inputPowerW);

    if ([speed, ps, pd, vol, time, power].some((n) => !Number.isFinite(n))) {
      return 'All numeric fields must contain valid finite numbers.';
    }
    if (speed < 200 || speed > 5000) {
      return 'Speed must be between 200 and 5000 RPM.';
    }
    if (ps > 50 || ps < -101.3) {
      return 'Suction pressure must be within physical gauge limits (-101.3 to 50 kPa).';
    }
    if (pd < -50 || pd > 2000) {
      return 'Delivery pressure must be between -50 and 2000 kPa.';
    }
    if (vol < 0 || vol > 500) {
      return 'Collection volume must be between 0 and 500 L.';
    }
    if (time <= 0 || time > 3600) {
      return 'Collection time must be strictly positive (> 0 s and ≤ 3600 s).';
    }
    if (power <= 0 || power > 50000) {
      return 'Input power must be greater than 0 W.';
    }
    return null;
  };

  const startEdit = (row: ObservationRow) => {
    setValidationError(null);
    setEditingId(row.id);
    setEditValues({
      speedRpm: String(row.speedRpm),
      suctionPressureKpa: String(row.suctionPressureKpa),
      deliveryPressureKpa: String(row.deliveryPressureKpa),
      collectionVolumeL: String(row.collectionVolumeL),
      collectionTimeS: String(row.collectionTimeS),
      inputPowerW: String(row.inputPowerW),
    });
  };

  const saveEdit = (existing: ObservationRow) => {
    if (!editValues) return;
    const err = validateFields(editValues);
    if (err) {
      setValidationError(err);
      return;
    }
    const updated = recalculateObservationRow(
      {
        ...existing,
        speedRpm: Number(editValues.speedRpm),
        suctionPressureKpa: Number(editValues.suctionPressureKpa),
        deliveryPressureKpa: Number(editValues.deliveryPressureKpa),
        collectionVolumeL: Number(editValues.collectionVolumeL),
        collectionTimeS: Number(editValues.collectionTimeS),
        inputPowerW: Number(editValues.inputPowerW),
        isManualEdit: true,
      },
      design
    );
    onUpdateRow(updated);
    setEditingId(null);
    setEditValues(null);
    setValidationError(null);
  };

  const handleCreateManual = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateFields(newForm);
    if (err) {
      setValidationError(err);
      return;
    }
    const nextNum =
      observations.length > 0
        ? Math.max(...observations.map((o) => o.trialNumber)) + 1
        : 1;
    const created = recalculateObservationRow(
      {
        id: `trial-${Date.now()}`,
        trialNumber: nextNum,
        speedRpm: Number(newForm.speedRpm),
        suctionPressureKpa: Number(newForm.suctionPressureKpa),
        deliveryPressureKpa: Number(newForm.deliveryPressureKpa),
        collectionVolumeL: Number(newForm.collectionVolumeL),
        collectionTimeS: Number(newForm.collectionTimeS),
        inputPowerW: Number(newForm.inputPowerW),
        inputPowerMode: design.inputPowerMode,
        waterTempC: 20,
        timestamp: new Date().toISOString(),
        isManualEdit: true,
      },
      design
    );
    onAddManualTrial(created);
    setShowAddForm(false);
    setValidationError(null);
  };

  return (
    <div className="space-y-5">
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Empirical Data Log · {observations.length} {observations.length === 1 ? 'Trial' : 'Trials'} Recorded (5 min, 8–10 recommended)
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Observation Table
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setValidationError(null);
                setShowAddForm((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Trial Manually
            </button>
            <button
              type="button"
              disabled={observations.length === 0}
              onClick={() => exportObservationsToCSV(observations, studentInfo)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              disabled={observations.length === 0}
              onClick={onResetTable}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-rose-200 text-rose-700 hover:bg-rose-50 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Table
            </button>
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-600">
          Columns shaded in light slate are <strong>Measured Instrument Readings</strong>; columns shaded in soft teal tint are <strong>Calculated Derived Quantities</strong> that update automatically whenever a reading is edited.
        </p>

        {validationError && (
          <div
            role="alert"
            className="mt-4 bg-rose-50 border border-rose-300 rounded-md px-4 py-2.5 flex items-center gap-2 text-xs text-rose-900"
          >
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleCreateManual}
            className="mt-4 bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-navy-900 uppercase tracking-wider">
                Enter Manual Trial Observation
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <label className="block">
                <span className="font-medium text-slate-700">Speed (RPM)</span>
                <input
                  type="number"
                  step="1"
                  value={newForm.speedRpm}
                  onChange={(e) => setNewForm({ ...newForm, speedRpm: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Suction P (kPa)</span>
                <input
                  type="number"
                  step="0.1"
                  value={newForm.suctionPressureKpa}
                  onChange={(e) => setNewForm({ ...newForm, suctionPressureKpa: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Delivery P (kPa)</span>
                <input
                  type="number"
                  step="0.1"
                  value={newForm.deliveryPressureKpa}
                  onChange={(e) => setNewForm({ ...newForm, deliveryPressureKpa: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Volume (L)</span>
                <input
                  type="number"
                  step="0.1"
                  value={newForm.collectionVolumeL}
                  onChange={(e) => setNewForm({ ...newForm, collectionVolumeL: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Time (s)</span>
                <input
                  type="number"
                  step="0.01"
                  value={newForm.collectionTimeS}
                  onChange={(e) => setNewForm({ ...newForm, collectionTimeS: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </label>
              <label className="block">
                <span className="font-medium text-slate-700">Input Power (W)</span>
                <input
                  type="number"
                  step="1"
                  value={newForm.inputPowerW}
                  onChange={(e) => setNewForm({ ...newForm, inputPowerW: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold rounded bg-teal-600 text-white hover:bg-teal-700"
              >
                Save Trial
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Responsive Observation Data Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {observations.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-navy-900">
              No experimental observations recorded yet.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Run the Virtual Pump Simulation, vary the delivery valve across 5–10 openings, and click &ldquo;Record Trial&rdquo; (or add manual readings above).
            </p>
            <button
              type="button"
              onClick={() => onNavigate('simulation')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800"
            >
              Go to Virtual Pump Simulation
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500 bg-slate-50">
                  <th colSpan={6} className="px-3 py-1.5 border-r border-slate-200 font-semibold">
                    Measured Readings
                  </th>
                  <th colSpan={6} className="px-3 py-1.5 font-semibold text-teal-800 bg-teal-50/50">
                    Calculated Quantities &amp; Actions
                  </th>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50 text-navy-900 font-semibold">
                  <th className="px-3 py-2.5 whitespace-nowrap">Trial</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Speed (RPM)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Suction P (kPa)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Delivery P (kPa)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Volume (L)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap border-r border-slate-200">Time (s)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap bg-teal-50/40">Discharge (m³/s)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap bg-teal-50/40">Total Head (m)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap bg-teal-50/40">Hydraulic Power (W)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Input Power (W)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap bg-teal-50/40">Efficiency (%)</th>
                  <th className="px-3 py-2.5 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {observations.map((row) => {
                  const isEditing = editingId === row.id && editValues !== null;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 font-semibold text-navy-900">
                        #{row.trialNumber}
                      </td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editValues.speedRpm}
                            onChange={(e) => setEditValues({ ...editValues, speedRpm: e.target.value })}
                            className="w-20 px-1.5 py-1 border border-slate-300 rounded bg-white"
                          />
                        ) : (
                          row.speedRpm.toFixed(0)
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.1"
                            value={editValues.suctionPressureKpa}
                            onChange={(e) =>
                              setEditValues({ ...editValues, suctionPressureKpa: e.target.value })
                            }
                            className="w-20 px-1.5 py-1 border border-slate-300 rounded bg-white"
                          />
                        ) : (
                          row.suctionPressureKpa.toFixed(2)
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.1"
                            value={editValues.deliveryPressureKpa}
                            onChange={(e) =>
                              setEditValues({ ...editValues, deliveryPressureKpa: e.target.value })
                            }
                            className="w-20 px-1.5 py-1 border border-slate-300 rounded bg-white"
                          />
                        ) : (
                          row.deliveryPressureKpa.toFixed(2)
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.1"
                            value={editValues.collectionVolumeL}
                            onChange={(e) =>
                              setEditValues({ ...editValues, collectionVolumeL: e.target.value })
                            }
                            className="w-16 px-1.5 py-1 border border-slate-300 rounded bg-white"
                          />
                        ) : (
                          row.collectionVolumeL.toFixed(2)
                        )}
                      </td>
                      <td className="px-3 py-2.5 border-r border-slate-200">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            value={editValues.collectionTimeS}
                            onChange={(e) =>
                              setEditValues({ ...editValues, collectionTimeS: e.target.value })
                            }
                            className="w-16 px-1.5 py-1 border border-slate-300 rounded bg-white"
                          />
                        ) : (
                          row.collectionTimeS.toFixed(2)
                        )}
                      </td>
                      <td className="px-3 py-2.5 bg-teal-50/20 text-navy-900 font-medium">
                        {row.dischargeM3s.toFixed(5)}
                      </td>
                      <td className="px-3 py-2.5 bg-teal-50/20 text-navy-900 font-medium">
                        {row.totalHeadM.toFixed(2)}
                      </td>
                      <td className="px-3 py-2.5 bg-teal-50/20 text-navy-900 font-medium">
                        {row.hydraulicPowerW.toFixed(1)}
                      </td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input
                            type="number"
                            step="1"
                            value={editValues.inputPowerW}
                            onChange={(e) =>
                              setEditValues({ ...editValues, inputPowerW: e.target.value })
                            }
                            className="w-20 px-1.5 py-1 border border-slate-300 rounded bg-white"
                          />
                        ) : (
                          row.inputPowerW.toFixed(1)
                        )}
                      </td>
                      <td className="px-3 py-2.5 bg-teal-50/20 font-semibold text-teal-800">
                        {row.efficiencyPct.toFixed(2)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-sans">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => saveEdit(row)}
                              className="p-1.5 rounded bg-teal-600 text-white hover:bg-teal-700"
                              aria-label="Save edited row"
                              title="Save"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditValues(null);
                                setValidationError(null);
                              }}
                              className="p-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-100"
                              aria-label="Cancel edit"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(row)}
                              className="p-1.5 rounded text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                              aria-label={`Edit trial ${row.trialNumber}`}
                              title="Edit reading"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRow(row.id)}
                              className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                              aria-label={`Delete trial ${row.trialNumber}`}
                              title="Delete trial"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
