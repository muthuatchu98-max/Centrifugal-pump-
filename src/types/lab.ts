export type SectionId =
  | 'dashboard'
  | 'introduction'
  | 'objectives'
  | 'theory'
  | 'apparatus'
  | 'procedure'
  | 'simulation'
  | 'observations'
  | 'calculations'
  | 'curves'
  | 'results'
  | 'viva'
  | 'report'
  | 'history'
  | 'resources'
  | 'about';

export type InputPowerMode = 'electrical' | 'shaft';

export interface PumpDesignConfig {
  nominalSpeedRpm: number;      // N0 (RPM), e.g., 1450
  shutOffHeadM: number;         // H0 (m), e.g., 24.0
  pumpCurveCoeffA: number;      // a (s^2 / m^5), e.g., 120000
  staticHeadM: number;          // Hstatic (m), e.g., 4.5
  qBepM3s: number;              // Nominal BEP discharge (m^3/s), e.g., 0.0085
  maxPumpEfficiencyPct: number; // eta_max (%), e.g., 72
  motorEfficiencyPct: number;   // motor efficiency (%), e.g., 86
  suctionPipeDiaM: number;      // Ds (m), e.g., 0.065
  deliveryPipeDiaM: number;     // Dd (m), e.g., 0.050
  suctionElevationM: number;    // Zs (m), e.g., 0.0
  deliveryElevationM: number;   // Zd (m), e.g., 0.35
  measuringTankAreaM2: number;  // Tank plan area (m^2), e.g., 0.25
  supplyVoltageV: number;       // V (V), e.g., 230
  powerFactor: number;          // PF, e.g., 0.85
  inputPowerMode: InputPowerMode;
}

export interface SimulationState {
  isRunning: boolean;
  isPrimed: boolean;
  safetyAcknowledged: boolean;
  speedRpm: number;
  deliveryValvePct: number;
  suctionValveOpen: boolean;
  waterTempC: number;
  tankCollecting: boolean;
  tankElapsedSec: number;
  tankCollectedLiters: number;
  tankTargetLiters: number;
}

export interface LiveTelemetry {
  waterDensityKgM3: number;
  dynamicViscosityPas: number;
  dischargeM3s: number;
  dischargeLps: number;
  suctionVelMs: number;
  deliveryVelMs: number;
  suctionPressurePa: number;
  suctionPressureKpa: number;
  suctionVacuumMmHg: number;
  deliveryPressurePa: number;
  deliveryPressureKpa: number;
  deliveryHeadM: number;
  totalHeadM: number;
  staticHeadM: number;
  systemResistanceK: number;
  hydraulicPowerW: number;
  shaftPowerW: number;
  electricalPowerW: number;
  currentA: number;
  pumpEfficiencyPct: number;
  overallEfficiencyPct: number;
  cavitationRisk: boolean;
  statusLabel: string;
}

export interface ObservationRow {
  id: string;
  trialNumber: number;
  speedRpm: number;
  suctionPressureKpa: number;  // Gauge pressure in kPa (negative = vacuum)
  deliveryPressureKpa: number; // Gauge pressure in kPa
  collectionVolumeL: number;   // Volume collected in Liters
  collectionTimeS: number;     // Collection time in seconds
  inputPowerW: number;         // Measured wattmeter or shaft dynamometer input power (W)
  inputPowerMode: InputPowerMode;
  waterTempC: number;
  deliveryValvePct?: number;
  timestamp: string;
  isManualEdit: boolean;
  // Derived quantities
  dischargeM3s: number;
  suctionVelMs: number;
  deliveryVelMs: number;
  totalHeadM: number;
  hydraulicPowerW: number;
  efficiencyPct: number;
}

export interface ProcedureState {
  currentStep: number;
  completedSteps: number[];
  inspectedComponents: string[];
  setupChecklist: {
    sumpChecked: boolean;
    pipesInspected: boolean;
    gaugesZeroed: boolean;
    suctionValveChecked: boolean;
    deliveryValvePositioned: boolean;
  };
  shutdownChecklist: {
    deliveryClosedBeforeStop: boolean;
    motorStopped: boolean;
    tankDrained: boolean;
  };
}

export interface StudentInfo {
  name: string;
  rollNumber: string;
  department: string;
  institution: string;
  academicYear: string;
  course: string;
  date: string;
}

export interface LabResultsSummary {
  hasData: boolean;
  trialCount: number;
  avgSpeedRpm: number;
  maxDischargeM3s: number;
  maxHeadM: number;
  maxEfficiencyPct: number;
  bepDischargeM3s: number;
  bepHeadM: number;
  bepInputPowerW: number;
  bepTrialNumber: number;
  bepSpeedRpm: number;
}

export interface SavedExperimentSession {
  id: string;
  savedAt: string;
  title: string;
  studentInfo: StudentInfo;
  designConfig: PumpDesignConfig;
  observations: ObservationRow[];
  procedureState: ProcedureState;
  aimText: string;
  conclusionText: string;
  resultsSummary: LabResultsSummary;
}

export interface ApparatusComponentInfo {
  id: string;
  number: number;
  name: string;
  category: 'Suction & Sump' | 'Pump & Drive' | 'Delivery & Measurement';
  functionDesc: string;
  workingPrinciple: string;
  engineeringSignificance: string;
}

export interface VivaQuestion {
  id: number;
  topic: string;
  question: string;
  answer: string;
}
