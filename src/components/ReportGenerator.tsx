import React, { useState } from 'react';
import { BookmarkPlus, CheckCircle2, Printer } from 'lucide-react';
import {
  APPARATUS_COMPONENTS,
  LEARNING_OBJECTIVES,
  PROCEDURE_STEPS,
  VIVA_QUESTIONS,
} from '../data/educationalContent';
import type {
  LabResultsSummary,
  ObservationRow,
  PumpDesignConfig,
  StudentInfo,
} from '../types/lab';
import { GRAVITY, getWaterDensity } from '../utils/hydraulicCalculations';
import { CharacteristicCurves } from './CharacteristicCurves';

interface ReportGeneratorProps {
  studentInfo: StudentInfo;
  onUpdateStudentInfo: (patch: Partial<StudentInfo>) => void;
  aimText: string;
  onUpdateAim: (text: string) => void;
  conclusionText: string;
  onUpdateConclusion: (text: string) => void;
  observations: ObservationRow[];
  design: PumpDesignConfig;
  resultsSummary: LabResultsSummary;
  onSaveToHistory: () => void;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  studentInfo,
  onUpdateStudentInfo,
  aimText,
  onUpdateAim,
  conclusionText,
  onUpdateConclusion,
  observations,
  design,
  resultsSummary,
  onSaveToHistory,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const sampleRow =
    observations.find((r) => r.trialNumber === resultsSummary.bepTrialNumber) ||
    observations[0] ||
    null;

  const handlePrint = () => {
    window.print();
  };

  const handleArchive = () => {
    onSaveToHistory();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Screen-Only Controls & Student Info Editor */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5 no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Academic Laboratory Report Builder
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Student Lab Report
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleArchive}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md border border-teal-600 text-teal-700 hover:bg-teal-50 transition-colors whitespace-nowrap"
            >
              <BookmarkPlus className="w-4 h-4" />
              Save to Experiment History
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white hover:bg-navy-800 transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-teal-400" />
              Print Report / Save as PDF
            </button>
          </div>
        </div>

        {savedNotice && (
          <div className="bg-teal-50 border border-teal-300 rounded-md px-4 py-2.5 flex items-center gap-2 text-xs text-teal-900">
            <CheckCircle2 className="w-4 h-4 text-teal-700" />
            <span>Experiment session and laboratory report saved to Experiment History.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="block">
            <span className="font-semibold text-slate-700">Student Name</span>
            <input
              type="text"
              value={studentInfo.name}
              onChange={(e) => onUpdateStudentInfo({ name: e.target.value })}
              placeholder="e.g., Ananya Sharma"
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Roll / Registration No.</span>
            <input
              type="text"
              value={studentInfo.rollNumber}
              onChange={(e) => onUpdateStudentInfo({ rollNumber: e.target.value })}
              placeholder="e.g., 24CE1042"
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-mono"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Department</span>
            <input
              type="text"
              value={studentInfo.department}
              onChange={(e) => onUpdateStudentInfo({ department: e.target.value })}
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Institution</span>
            <input
              type="text"
              value={studentInfo.institution}
              onChange={(e) => onUpdateStudentInfo({ institution: e.target.value })}
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Academic Year</span>
            <input
              type="text"
              value={studentInfo.academicYear}
              onChange={(e) => onUpdateStudentInfo({ academicYear: e.target.value })}
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-mono"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="font-semibold text-slate-700">Course / Subject</span>
            <input
              type="text"
              value={studentInfo.course}
              onChange={(e) => onUpdateStudentInfo({ course: e.target.value })}
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Date of Experiment</span>
            <input
              type="date"
              value={studentInfo.date}
              onChange={(e) => onUpdateStudentInfo({ date: e.target.value })}
              className="mt-1 w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-mono"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <label className="block">
            <span className="font-semibold text-slate-700">Editable Aim</span>
            <textarea
              rows={3}
              value={aimText}
              onChange={(e) => onUpdateAim(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-800"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Editable Conclusion</span>
            <textarea
              rows={3}
              value={conclusionText}
              onChange={(e) => onUpdateConclusion(e.target.value)}
              placeholder="Enter final engineering conclusion..."
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded bg-white text-slate-800"
            />
          </label>
        </div>
      </section>

      {/* Printable Academic Report Sheet */}
      <article className="bg-white border border-slate-200 rounded-lg p-8 lg:p-10 space-y-7 print-container text-slate-900">
        {/* Institutional Header */}
        <header className="border-b-2 border-navy-900 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider">
                {studentInfo.institution} · {studentInfo.department}
              </p>
              <h2 className="text-xl font-bold text-navy-900 mt-1">
                LABORATORY REPORT — CIVIL &amp; HYDRAULICS ENGINEERING
              </h2>
              <p className="text-sm font-semibold text-slate-700 mt-0.5">
                {studentInfo.course} · Academic Year {studentInfo.academicYear}
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums space-y-0.5 text-right">
              <p>
                <strong>Date:</strong> {studentInfo.date}
              </p>
              <p>
                <strong>Student:</strong> {studentInfo.name || '________________'}
              </p>
              <p>
                <strong>Roll No:</strong> {studentInfo.rollNumber || '________________'}
              </p>
            </div>
          </div>
        </header>

        {/* 1. Experiment Title */}
        <section>
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            1. Experiment Title
          </h3>
          <p className="text-sm font-semibold">
            Characteristics of Centrifugal Pump (Constant-Speed Performance Test)
          </p>
        </section>

        {/* 2. Aim */}
        <section>
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            2. Aim
          </h3>
          <p className="text-sm leading-relaxed">{aimText}</p>
        </section>

        {/* 3. Objectives */}
        <section>
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            3. Learning Objectives
          </h3>
          <ol className="list-decimal pl-5 text-xs space-y-1 leading-relaxed">
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ol>
        </section>

        {/* 4. Theory */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            4. Theory &amp; Governing Equations
          </h3>
          <p className="text-xs leading-relaxed mb-2">
            A centrifugal pump converts mechanical rotational energy into hydraulic energy through centrifugal action of a rotating impeller inside a spiral volute casing. Water enters axially at the impeller eye, moves radially outward with increased velocity and pressure, and diffuses inside the expanding volute passage.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded p-3">
            <div>Q = V / t (m³/s)</div>
            <div>V = Q / (πD²/4) (m/s)</div>
            <div>H = (Pd−Ps)/(ρg) + (Vd²−Vs²)/(2g) + (Zd−Zs) (m)</div>
            <div>Ph = ρ·g·Q·H (W)</div>
            <div>ηpump = (Ph / Pshaft) × 100%</div>
            <div>ηoverall = (Ph / Pelectrical) × 100%</div>
          </div>
        </section>

        {/* 5. Apparatus */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            5. Apparatus Used
          </h3>
          <p className="text-xs leading-relaxed">
            Closed-loop centrifugal pump test rig comprising:{' '}
            {APPARATUS_COMPONENTS.map((c) => c.name).join(', ')}. Pipe diameters: Suction D<sub>s</sub> ={' '}
            {(design.suctionPipeDiaM * 1000).toFixed(0)} mm, Delivery D<sub>d</sub> ={' '}
            {(design.deliveryPipeDiaM * 1000).toFixed(0)} mm, Elevation difference (Z<sub>d</sub> − Z<sub>s</sub>) ={' '}
            {(design.deliveryElevationM - design.suctionElevationM).toFixed(2)} m.
          </p>
        </section>

        {/* 6. Experimental Procedure */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            6. Experimental Procedure Summary
          </h3>
          <ol className="list-decimal pl-5 text-xs space-y-1 leading-relaxed">
            {PROCEDURE_STEPS.map((s) => (
              <li key={s.step}>
                <strong>{s.title}:</strong> {s.instruction}
              </li>
            ))}
          </ol>
        </section>

        {/* 7. Observation Table */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            7. Observation Table
          </h3>
          {observations.length === 0 ? (
            <p className="text-xs text-slate-600 italic">
              No experimental observations have been recorded yet. Complete trials in the Virtual Pump Simulation to populate this table.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border-collapse border border-slate-300 font-mono tabular-nums">
                <thead>
                  <tr className="bg-slate-100 text-left">
                    <th className="border border-slate-300 px-2 py-1.5">Trial</th>
                    <th className="border border-slate-300 px-2 py-1.5">Speed (RPM)</th>
                    <th className="border border-slate-300 px-2 py-1.5">Ps (kPa)</th>
                    <th className="border border-slate-300 px-2 py-1.5">Pd (kPa)</th>
                    <th className="border border-slate-300 px-2 py-1.5">Vol (L)</th>
                    <th className="border border-slate-300 px-2 py-1.5">Time (s)</th>
                    <th className="border border-slate-300 px-2 py-1.5">Q (m³/s)</th>
                    <th className="border border-slate-300 px-2 py-1.5">H (m)</th>
                    <th className="border border-slate-300 px-2 py-1.5">Ph (W)</th>
                    <th className="border border-slate-300 px-2 py-1.5">P_in (W)</th>
                    <th className="border border-slate-300 px-2 py-1.5">η (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {observations.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 px-2 py-1">{r.trialNumber}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.speedRpm.toFixed(0)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.suctionPressureKpa.toFixed(2)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.deliveryPressureKpa.toFixed(2)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.collectionVolumeL.toFixed(1)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.collectionTimeS.toFixed(2)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.dischargeM3s.toFixed(5)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.totalHeadM.toFixed(2)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.hydraulicPowerW.toFixed(1)}</td>
                      <td className="border border-slate-300 px-2 py-1">{r.inputPowerW.toFixed(1)}</td>
                      <td className="border border-slate-300 px-2 py-1 font-semibold">{r.efficiencyPct.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 8. Sample Calculations */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            8. Sample Calculations {sampleRow ? `(Based on Trial #${sampleRow.trialNumber})` : ''}
          </h3>
          {!sampleRow ? (
            <p className="text-xs text-slate-600 italic">
              Sample calculations will appear once at least one trial observation is recorded.
            </p>
          ) : (
            (() => {
              const rho = getWaterDensity(sampleRow.waterTempC || 20);
              const volM3 = sampleRow.collectionVolumeL / 1000;
              const pdPa = sampleRow.deliveryPressureKpa * 1000;
              const psPa = sampleRow.suctionPressureKpa * 1000;
              return (
                <div className="text-xs font-mono space-y-1.5 bg-slate-50 border border-slate-200 rounded p-3.5 tabular-nums">
                  <p>
                    1. Discharge: Q = V / t = {volM3.toFixed(4)} / {sampleRow.collectionTimeS.toFixed(2)} ={' '}
                    <strong>{sampleRow.dischargeM3s.toFixed(5)} m³/s</strong>
                  </p>
                  <p>
                    2. Suction Velocity: Vs = Q / As = <strong>{sampleRow.suctionVelMs.toFixed(3)} m/s</strong> · Delivery Velocity: Vd = <strong>{sampleRow.deliveryVelMs.toFixed(3)} m/s</strong>
                  </p>
                  <p>
                    3. Total Head: H = ({pdPa.toFixed(0)} − {psPa.toFixed(0)}) / ({rho.toFixed(1)} × {GRAVITY}) + ({sampleRow.deliveryVelMs.toFixed(2)}² − {sampleRow.suctionVelMs.toFixed(2)}²) / (2 × {GRAVITY}) + {(design.deliveryElevationM - design.suctionElevationM).toFixed(2)} ={' '}
                    <strong>{sampleRow.totalHeadM.toFixed(2)} m</strong>
                  </p>
                  <p>
                    4. Hydraulic Power: Ph = ρ · g · Q · H = {rho.toFixed(1)} × {GRAVITY} × {sampleRow.dischargeM3s.toFixed(5)} × {sampleRow.totalHeadM.toFixed(2)} ={' '}
                    <strong>{sampleRow.hydraulicPowerW.toFixed(2)} W</strong>
                  </p>
                  <p>
                    5. {sampleRow.inputPowerMode === 'electrical' ? 'Overall Wire-to-Water Efficiency' : 'Pump Shaft Efficiency'}: η = ({sampleRow.hydraulicPowerW.toFixed(2)} / {sampleRow.inputPowerW.toFixed(1)}) × 100 ={' '}
                    <strong>{sampleRow.efficiencyPct.toFixed(2)}%</strong>
                  </p>
                </div>
              );
            })()
          )}
        </section>

        {/* 9. Characteristic Curves */}
        <section>
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-3">
            9. Characteristic Curves
          </h3>
          {observations.length === 0 ? (
            <p className="text-xs text-slate-600 italic">
              No recorded experimental observations available to plot characteristic curves.
            </p>
          ) : (
            <CharacteristicCurves
              observations={observations}
              design={design}
              onNavigate={() => {}}
              compactPrintMode
            />
          )}
        </section>

        {/* 10. Results */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            10. Results
          </h3>
          {!resultsSummary.hasData ? (
            <p className="text-xs text-slate-600 italic">No experimental results recorded yet.</p>
          ) : (
            <ul className="text-xs space-y-1 font-mono tabular-nums">
              <li>• Average Rotational Speed: {resultsSummary.avgSpeedRpm.toFixed(0)} RPM</li>
              <li>• Maximum Measured Discharge: {resultsSummary.maxDischargeM3s.toFixed(5)} m³/s ({(resultsSummary.maxDischargeM3s * 1000).toFixed(2)} L/s)</li>
              <li>• Maximum Measured Total Head: {resultsSummary.maxHeadM.toFixed(2)} m</li>
              <li>• Maximum Calculated Efficiency: {resultsSummary.maxEfficiencyPct.toFixed(2)}%</li>
              <li>
                • Best Efficiency Point (BEP): Trial #{resultsSummary.bepTrialNumber} at Q = {resultsSummary.bepDischargeM3s.toFixed(5)} m³/s, H = {resultsSummary.bepHeadM.toFixed(2)} m, P_in = {resultsSummary.bepInputPowerW.toFixed(1)} W
              </li>
            </ul>
          )}
        </section>

        {/* 11. Conclusion */}
        <section className="print-break-inside-avoid">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            11. Conclusion
          </h3>
          <p className="text-xs leading-relaxed">
            {conclusionText.trim() ||
              'Conclusion not yet entered. Complete the Results and Conclusion editor to finalize this section.'}
          </p>
        </section>

        {/* 12. Viva Questions */}
        <section className="print-page-break">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wide border-b border-slate-200 pb-1 mb-2">
            12. Viva Voce Reference Questions
          </h3>
          <div className="space-y-2 text-xs">
            {VIVA_QUESTIONS.slice(0, 8).map((q) => (
              <div key={q.id}>
                <p className="font-semibold text-navy-900">
                  Q{q.id}. {q.question}
                </p>
                <p className="text-slate-700 leading-relaxed pl-4">{q.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
};
