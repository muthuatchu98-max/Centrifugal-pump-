import type {
  ObservationRow,
  ProcedureState,
  PumpDesignConfig,
  SavedExperimentSession,
  StudentInfo,
} from '../types/lab';
import { DEFAULT_PUMP_DESIGN } from './hydraulicCalculations';

const STORAGE_KEY_ACTIVE = 'civil_hydraulics_pump_lab_active_v1';
const STORAGE_KEY_HISTORY = 'civil_hydraulics_pump_lab_history_v1';

export interface ActiveLabPersistence {
  studentInfo: StudentInfo;
  designConfig: PumpDesignConfig;
  observations: ObservationRow[];
  procedureState: ProcedureState;
  aimText: string;
  conclusionText: string;
  safetyAcknowledged: boolean;
}

export const DEFAULT_STUDENT_INFO: StudentInfo = {
  name: '',
  rollNumber: '',
  department: 'Department of Civil Engineering',
  institution: 'Institute of Engineering & Technology',
  academicYear: '2026–2027',
  course: 'CE304 — Fluid Mechanics & Hydraulic Machines Lab',
  date: new Date().toISOString().split('T')[0],
};

export const DEFAULT_AIM_TEXT =
  'To conduct a performance test on a centrifugal pump test rig at constant speed and to plot its characteristic curves (Total Head vs Discharge, Input Power vs Discharge, and Efficiency vs Discharge), and thereby determine the Best Efficiency Point (BEP).';

export const DEFAULT_PROCEDURE_STATE: ProcedureState = {
  currentStep: 1,
  completedSteps: [],
  inspectedComponents: [],
  setupChecklist: {
    sumpChecked: false,
    pipesInspected: false,
    gaugesZeroed: false,
    suctionValveChecked: false,
    deliveryValvePositioned: false,
  },
  shutdownChecklist: {
    deliveryClosedBeforeStop: false,
    motorStopped: false,
    tankDrained: false,
  },
};

export function loadActiveLabState(): ActiveLabPersistence | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACTIVE);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveLabPersistence>;
    return {
      studentInfo: { ...DEFAULT_STUDENT_INFO, ...(parsed.studentInfo || {}) },
      designConfig: { ...DEFAULT_PUMP_DESIGN, ...(parsed.designConfig || {}) },
      observations: Array.isArray(parsed.observations) ? parsed.observations : [],
      procedureState: {
        ...DEFAULT_PROCEDURE_STATE,
        ...(parsed.procedureState || {}),
        setupChecklist: {
          ...DEFAULT_PROCEDURE_STATE.setupChecklist,
          ...(parsed.procedureState?.setupChecklist || {}),
        },
        shutdownChecklist: {
          ...DEFAULT_PROCEDURE_STATE.shutdownChecklist,
          ...(parsed.procedureState?.shutdownChecklist || {}),
        },
      },
      aimText: parsed.aimText || DEFAULT_AIM_TEXT,
      conclusionText: parsed.conclusionText || '',
      safetyAcknowledged: Boolean(parsed.safetyAcknowledged),
    };
  } catch {
    return null;
  }
}

export function saveActiveLabState(state: ActiveLabPersistence): void {
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function clearActiveLabState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_ACTIVE);
  } catch {
    // Ignore
  }
}

export function loadExperimentHistory(): SavedExperimentSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExperimentToHistory(session: SavedExperimentSession): SavedExperimentSession[] {
  const existing = loadExperimentHistory();
  const updated = [session, ...existing.filter((s) => s.id !== session.id)].slice(0, 25);
  try {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function deleteExperimentFromHistory(id: string): SavedExperimentSession[] {
  const existing = loadExperimentHistory();
  const updated = existing.filter((s) => s.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllExperimentHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_HISTORY);
  } catch {
    // Ignore
  }
}

export function exportObservationsToCSV(
  observations: ObservationRow[],
  studentInfo: StudentInfo
): void {
  const headers = [
    'Trial',
    'Speed (RPM)',
    'Suction Pressure (kPa)',
    'Delivery Pressure (kPa)',
    'Collection Volume (L)',
    'Collection Time (s)',
    'Discharge (m3/s)',
    'Suction Velocity (m/s)',
    'Delivery Velocity (m/s)',
    'Total Head (m)',
    'Hydraulic Power (W)',
    'Input Power (W)',
    'Efficiency (%)',
    'Power Mode',
  ];

  const rows = observations.map((r) => [
    r.trialNumber,
    r.speedRpm.toFixed(0),
    r.suctionPressureKpa.toFixed(2),
    r.deliveryPressureKpa.toFixed(2),
    r.collectionVolumeL.toFixed(2),
    r.collectionTimeS.toFixed(2),
    r.dischargeM3s.toFixed(6),
    r.suctionVelMs.toFixed(3),
    r.deliveryVelMs.toFixed(3),
    r.totalHeadM.toFixed(3),
    r.hydraulicPowerW.toFixed(2),
    r.inputPowerW.toFixed(2),
    r.efficiencyPct.toFixed(2),
    r.inputPowerMode === 'electrical' ? 'Electrical (Overall)' : 'Shaft',
  ]);

  const metaLines = [
    `"Experiment","Characteristics of Centrifugal Pump"`,
    `"Student Name","${(studentInfo.name || 'Not Specified').replace(/"/g, '""')}"`,
    `"Roll Number","${(studentInfo.rollNumber || 'Not Specified').replace(/"/g, '""')}"`,
    `"Date","${studentInfo.date}"`,
    '',
  ];

  const csvContent =
    metaLines.join('\n') +
    [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `centrifugal_pump_observations_${studentInfo.rollNumber || 'lab'}_${studentInfo.date}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
