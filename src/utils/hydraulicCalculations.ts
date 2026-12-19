import type {
  InputPowerMode,
  LabResultsSummary,
  LiveTelemetry,
  ObservationRow,
  PumpDesignConfig,
  SimulationState,
} from '../types/lab';

export const GRAVITY = 9.81; // m/s^2

export const DEFAULT_PUMP_DESIGN: PumpDesignConfig = {
  nominalSpeedRpm: 1450,
  shutOffHeadM: 24.0,
  pumpCurveCoeffA: 120000,
  staticHeadM: 4.5,
  qBepM3s: 0.0085,
  maxPumpEfficiencyPct: 72,
  motorEfficiencyPct: 86,
  suctionPipeDiaM: 0.065,
  deliveryPipeDiaM: 0.050,
  suctionElevationM: 0.0,
  deliveryElevationM: 0.35,
  measuringTankAreaM2: 0.25,
  supplyVoltageV: 230,
  powerFactor: 0.85,
  inputPowerMode: 'electrical',
};

export const DEFAULT_SIMULATION_STATE: SimulationState = {
  isRunning: false,
  isPrimed: false,
  safetyAcknowledged: false,
  speedRpm: 1450,
  deliveryValvePct: 35,
  suctionValveOpen: true,
  waterTempC: 20,
  tankCollecting: false,
  tankElapsedSec: 0,
  tankCollectedLiters: 0,
  tankTargetLiters: 20,
};

/**
 * Water density (kg/m^3) as a function of temperature T (°C)
 * Standard engineering correlation valid for 0°C to 60°C.
 */
export function getWaterDensity(tempC: number): number {
  const t = Math.max(0, Math.min(60, tempC));
  // Kell / Tanaka empirical density approximation
  const num =
    999.83952 +
    16.945176 * t -
    7.9870401e-3 * t * t -
    46.170461e-6 * Math.pow(t, 3) +
    105.56302e-9 * Math.pow(t, 4) -
    280.54253e-12 * Math.pow(t, 5);
  const den = 1 + 16.89785e-3 * t;
  return num / den;
}

/**
 * Dynamic viscosity of water (Pa·s) as a function of temperature T (°C)
 * Vogel-type correlation: mu = A * 10^(B / (T_K - C))
 */
export function getWaterViscosity(tempC: number): number {
  const tK = Math.max(273.15, Math.min(340, tempC + 273.15));
  return 2.414e-5 * Math.pow(10, 247.8 / (tK - 140));
}

export function getPipeArea(diameterM: number): number {
  return (Math.PI * diameterM * diameterM) / 4;
}

/**
 * System resistance coefficient K (s^2/m^5) as a function of delivery valve opening (%).
 * Base piping resistance K_base = 80000 s^2/m^5 at 100% open.
 */
export function getSystemResistanceK(deliveryValvePct: number): number {
  if (deliveryValvePct <= 0) {
    return 1e12;
  }
  const v = Math.max(1, Math.min(100, deliveryValvePct));
  const kBase = 80000;
  const kValve = 25000 * (Math.pow(100 / v, 2.3) - 1);
  return kBase + kValve;
}

/**
 * Compute live hydraulic and electrical telemetry for the virtual centrifugal pump test rig.
 * Uses the simplified pump-system operating-point model:
 *   Q = sqrt((H0*(N/N0)^2 - Hstatic) / (a*(N0/N)^2 + K))
 *   Hp = H0*(N/N0)^2 - a*(N0/N)^2 * Q^2
 *   eta = eta_max * x * exp(1 - x), x = Q / (Q_BEP * (N/N0))
 */
export function computeLiveTelemetry(
  sim: SimulationState,
  design: PumpDesignConfig
): LiveTelemetry {
  const rho = getWaterDensity(sim.waterTempC);
  const mu = getWaterViscosity(sim.waterTempC);
  const areaS = getPipeArea(design.suctionPipeDiaM);
  const areaD = getPipeArea(design.deliveryPipeDiaM);
  const kSys = getSystemResistanceK(sim.deliveryValvePct);

  if (!sim.isRunning || !sim.isPrimed) {
    const statusLabel = !sim.isPrimed
      ? 'Not Primed (Motor Interlocked)'
      : 'Motor Off (Standby)';
    return {
      waterDensityKgM3: rho,
      dynamicViscosityPas: mu,
      dischargeM3s: 0,
      dischargeLps: 0,
      suctionVelMs: 0,
      deliveryVelMs: 0,
      suctionPressurePa: 0,
      suctionPressureKpa: 0,
      suctionVacuumMmHg: 0,
      deliveryPressurePa: 0,
      deliveryPressureKpa: 0,
      deliveryHeadM: 0,
      totalHeadM: 0,
      staticHeadM: design.staticHeadM,
      systemResistanceK: kSys,
      hydraulicPowerW: 0,
      shaftPowerW: 0,
      electricalPowerW: 0,
      currentA: 0,
      pumpEfficiencyPct: 0,
      overallEfficiencyPct: 0,
      cavitationRisk: false,
      statusLabel,
    };
  }

  const nRatio = sim.speedRpm / Math.max(1, design.nominalSpeedRpm);
  const scaledH0 = design.shutOffHeadM * nRatio * nRatio;
  const scaledA = design.pumpCurveCoeffA / Math.max(0.05, nRatio * nRatio);

  let dischargeM3s = 0;
  let totalHeadM = 0;

  if (!sim.suctionValveOpen || sim.deliveryValvePct <= 0) {
    // Closed valve / shut-off condition
    dischargeM3s = 0;
    totalHeadM = sim.suctionValveOpen ? scaledH0 : 0;
  } else {
    const netHeadAvailable = scaledH0 - design.staticHeadM;
    if (netHeadAvailable > 0) {
      dischargeM3s = Math.sqrt(netHeadAvailable / (scaledA + kSys));
      totalHeadM = scaledH0 - scaledA * dischargeM3s * dischargeM3s;
    } else {
      // Speed too low to overcome static head
      dischargeM3s = 0;
      totalHeadM = scaledH0;
    }
  }

  const dischargeLps = dischargeM3s * 1000;
  const suctionVelMs = areaS > 0 ? dischargeM3s / areaS : 0;
  const deliveryVelMs = areaD > 0 ? dischargeM3s / areaD : 0;

  // Suction gauge pressure: static suction lift (1.2 m) + velocity head + suction friction loss
  const suctionStaticLiftM = 1.2;
  const suctionFrictionK = 18000;
  const suctionHeadM = sim.suctionValveOpen
    ? -(
        suctionStaticLiftM +
        (suctionVelMs * suctionVelMs) / (2 * GRAVITY) +
        suctionFrictionK * dischargeM3s * dischargeM3s
      )
    : -6.5;

  const suctionPressurePa = rho * GRAVITY * suctionHeadM;
  const suctionPressureKpa = suctionPressurePa / 1000;
  const suctionVacuumMmHg = Math.max(0, (-suctionPressurePa / 133.322));

  // Delivery gauge pressure consistent with full Bernoulli equation:
  // H = (Pd - Ps)/(rho*g) + (Vd^2 - Vs^2)/(2g) + (Zd - Zs)
  const velHeadDiffM =
    (deliveryVelMs * deliveryVelMs - suctionVelMs * suctionVelMs) / (2 * GRAVITY);
  const elevDiffM = design.deliveryElevationM - design.suctionElevationM;
  const deliveryHeadM = totalHeadM + suctionHeadM - velHeadDiffM - elevDiffM;
  const deliveryPressurePa = rho * GRAVITY * deliveryHeadM;
  const deliveryPressureKpa = deliveryPressurePa / 1000;

  // Efficiency curve: eta = eta_max * x * exp(1 - x), x = Q / (Q_BEP * nRatio)
  const qBepScaled = design.qBepM3s * nRatio;
  let pumpEfficiencyPct = 0;
  if (dischargeM3s > 0 && qBepScaled > 0) {
    const x = dischargeM3s / qBepScaled;
    const rawEta = design.maxPumpEfficiencyPct * x * Math.exp(1 - x);
    pumpEfficiencyPct = Math.max(0, Math.min(95, rawEta));
  }

  const hydraulicPowerW = rho * GRAVITY * dischargeM3s * totalHeadM;

  // Shut-off / zero-discharge shaft churn power scaled by N^3
  const bepHydraulicW =
    rho *
    GRAVITY *
    design.qBepM3s *
    (design.shutOffHeadM - design.pumpCurveCoeffA * design.qBepM3s * design.qBepM3s);
  const nominalBepShaftW =
    bepHydraulicW / (Math.max(10, design.maxPumpEfficiencyPct) / 100);
  const churnPowerW = 0.28 * nominalBepShaftW * Math.pow(nRatio, 3);

  let shaftPowerW = churnPowerW;
  if (dischargeM3s > 0 && pumpEfficiencyPct > 0.5) {
    shaftPowerW = Math.max(churnPowerW * 0.85, hydraulicPowerW / (pumpEfficiencyPct / 100));
  } else if (!sim.suctionValveOpen) {
    shaftPowerW = churnPowerW * 0.65;
  }

  const motorEta = Math.max(0.4, Math.min(0.98, design.motorEfficiencyPct / 100));
  const electricalPowerW = shaftPowerW / motorEta;
  const currentA =
    electricalPowerW / (Math.max(100, design.supplyVoltageV) * Math.max(0.4, design.powerFactor));

  const overallEfficiencyPct =
    electricalPowerW > 0 && hydraulicPowerW > 0
      ? Math.min(95, (hydraulicPowerW / electricalPowerW) * 100)
      : 0;

  // Vapor pressure cavitation check (approx -50 kPa gauge at ambient lab temps)
  const cavitationRisk = suctionPressureKpa < -45 || !sim.suctionValveOpen;

  let statusLabel = 'Operating Nominally';
  if (!sim.suctionValveOpen) {
    statusLabel = 'Suction Valve Closed — Zero Flow Warning';
  } else if (sim.deliveryValvePct === 0) {
    statusLabel = 'Shut-Off Condition (Closed Delivery Valve)';
  } else if (cavitationRisk) {
    statusLabel = 'Elevated Suction Vacuum — Cavitation Risk';
  }

  return {
    waterDensityKgM3: rho,
    dynamicViscosityPas: mu,
    dischargeM3s,
    dischargeLps,
    suctionVelMs,
    deliveryVelMs,
    suctionPressurePa,
    suctionPressureKpa,
    suctionVacuumMmHg,
    deliveryPressurePa,
    deliveryPressureKpa,
    deliveryHeadM,
    totalHeadM,
    staticHeadM: design.staticHeadM,
    systemResistanceK: kSys,
    hydraulicPowerW,
    shaftPowerW,
    electricalPowerW,
    currentA,
    pumpEfficiencyPct,
    overallEfficiencyPct,
    cavitationRisk,
    statusLabel,
  };
}

/**
 * Recalculates all derived columns for an observation row from measured inputs.
 */
export function recalculateObservationRow(
  input: Omit<
    ObservationRow,
    | 'dischargeM3s'
    | 'suctionVelMs'
    | 'deliveryVelMs'
    | 'totalHeadM'
    | 'hydraulicPowerW'
    | 'efficiencyPct'
  >,
  design: PumpDesignConfig
): ObservationRow {
  const rho = getWaterDensity(input.waterTempC || 20);
  const areaS = getPipeArea(design.suctionPipeDiaM);
  const areaD = getPipeArea(design.deliveryPipeDiaM);

  const volM3 = Math.max(0, input.collectionVolumeL) / 1000;
  const timeS = Math.max(0.01, input.collectionTimeS);
  const dischargeM3s = input.collectionVolumeL > 0 ? volM3 / timeS : 0;

  const suctionVelMs = areaS > 0 ? dischargeM3s / areaS : 0;
  const deliveryVelMs = areaD > 0 ? dischargeM3s / areaD : 0;

  const pdPa = input.deliveryPressureKpa * 1000;
  const psPa = input.suctionPressureKpa * 1000;

  const pressureHeadM = (pdPa - psPa) / (rho * GRAVITY);
  const velocityHeadDiffM =
    (deliveryVelMs * deliveryVelMs - suctionVelMs * suctionVelMs) / (2 * GRAVITY);
  const elevDiffM = design.deliveryElevationM - design.suctionElevationM;
  const totalHeadM = Math.max(0, pressureHeadM + velocityHeadDiffM + elevDiffM);

  const hydraulicPowerW = rho * GRAVITY * dischargeM3s * totalHeadM;
  const efficiencyPct =
    input.inputPowerW > 0 && hydraulicPowerW > 0
      ? Math.min(100, (hydraulicPowerW / input.inputPowerW) * 100)
      : 0;

  return {
    ...input,
    dischargeM3s,
    suctionVelMs,
    deliveryVelMs,
    totalHeadM,
    hydraulicPowerW,
    efficiencyPct,
  };
}

/**
 * Generates curve sweeps for plotting the theoretical pump curve & system curve
 * on the live simulation viewport.
 */
export function generateOperatingCurves(
  sim: SimulationState,
  design: PumpDesignConfig
): Array<{
  dischargeLps: number;
  pumpHeadM: number;
  systemHeadM: number | null;
}> {
  const nRatio = sim.speedRpm / Math.max(1, design.nominalSpeedRpm);
  const scaledH0 = design.shutOffHeadM * nRatio * nRatio;
  const scaledA = design.pumpCurveCoeffA / Math.max(0.05, nRatio * nRatio);
  const kSys = getSystemResistanceK(sim.deliveryValvePct);

  const maxQ = Math.sqrt(Math.max(0.00001, scaledH0 / scaledA)) * 1.05;
  const points = 24;
  const result = [];

  for (let i = 0; i <= points; i++) {
    const q = (maxQ * i) / points;
    const hp = Math.max(0, scaledH0 - scaledA * q * q);
    const hsRaw = design.staticHeadM + kSys * q * q;
    const hs = hsRaw <= scaledH0 * 1.25 && sim.deliveryValvePct > 0 && sim.suctionValveOpen ? hsRaw : null;
    result.push({
      dischargeLps: Number((q * 1000).toFixed(2)),
      pumpHeadM: Number(hp.toFixed(2)),
      systemHeadM: hs !== null ? Number(hs.toFixed(2)) : null,
    });
  }
  return result;
}

/**
 * Generates explicitly labeled SIMULATED SAMPLE DATA (8 trials) for graph demonstration
 * when the student has not yet recorded observations and opts to preview sample curves.
 */
export function generateSimulatedSampleObservations(
  design: PumpDesignConfig
): ObservationRow[] {
  const valveSettings = [10, 20, 30, 45, 60, 75, 88, 100];
  return valveSettings.map((valvePct, idx) => {
    const sim: SimulationState = {
      ...DEFAULT_SIMULATION_STATE,
      isRunning: true,
      isPrimed: true,
      safetyAcknowledged: true,
      speedRpm: design.nominalSpeedRpm,
      deliveryValvePct: valvePct,
      suctionValveOpen: true,
      waterTempC: 20,
    };
    const tel = computeLiveTelemetry(sim, design);
    const volL = 20;
    const timeS = tel.dischargeLps > 0 ? Number((volL / tel.dischargeLps).toFixed(2)) : 60;
    const inputPowerW =
      design.inputPowerMode === 'electrical' ? tel.electricalPowerW : tel.shaftPowerW;

    return recalculateObservationRow(
      {
        id: `sample-${idx + 1}`,
        trialNumber: idx + 1,
        speedRpm: design.nominalSpeedRpm,
        suctionPressureKpa: Number(tel.suctionPressureKpa.toFixed(2)),
        deliveryPressureKpa: Number(tel.deliveryPressureKpa.toFixed(2)),
        collectionVolumeL: volL,
        collectionTimeS: timeS,
        inputPowerW: Number(inputPowerW.toFixed(1)),
        inputPowerMode: design.inputPowerMode,
        waterTempC: 20,
        deliveryValvePct: valvePct,
        timestamp: new Date().toISOString(),
        isManualEdit: false,
      },
      design
    );
  });
}

export function computeResultsSummary(observations: ObservationRow[]): LabResultsSummary {
  if (observations.length === 0) {
    return {
      hasData: false,
      trialCount: 0,
      avgSpeedRpm: 0,
      maxDischargeM3s: 0,
      maxHeadM: 0,
      maxEfficiencyPct: 0,
      bepDischargeM3s: 0,
      bepHeadM: 0,
      bepInputPowerW: 0,
      bepTrialNumber: 0,
      bepSpeedRpm: 0,
    };
  }

  const avgSpeedRpm =
    observations.reduce((sum, r) => sum + r.speedRpm, 0) / observations.length;
  const maxDischargeM3s = Math.max(...observations.map((r) => r.dischargeM3s));
  const maxHeadM = Math.max(...observations.map((r) => r.totalHeadM));

  let bepRow = observations[0];
  for (const row of observations) {
    if (row.efficiencyPct > bepRow.efficiencyPct) {
      bepRow = row;
    }
  }

  return {
    hasData: true,
    trialCount: observations.length,
    avgSpeedRpm,
    maxDischargeM3s,
    maxHeadM,
    maxEfficiencyPct: bepRow.efficiencyPct,
    bepDischargeM3s: bepRow.dischargeM3s,
    bepHeadM: bepRow.totalHeadM,
    bepInputPowerW: bepRow.inputPowerW,
    bepTrialNumber: bepRow.trialNumber,
    bepSpeedRpm: bepRow.speedRpm,
  };
}

export function buildSuggestedConclusion(summary: LabResultsSummary): string {
  if (!summary.hasData) {
    return 'No experimental observations have been recorded yet. Complete the virtual test run across at least 5 delivery valve openings to generate results and a verified engineering conclusion.';
  }

  return (
    `The performance test on the centrifugal pump was conducted across ${summary.trialCount} experimental trials at an average rotational speed of ${summary.avgSpeedRpm.toFixed(0)} RPM. ` +
    `As the delivery control valve was gradually opened, the discharge increased from lower flow rates up to a maximum recorded discharge of ${(summary.maxDischargeM3s * 1000).toFixed(2)} L/s (${summary.maxDischargeM3s.toFixed(5)} m³/s), while the total manometric head decreased inversely from a maximum of ${summary.maxHeadM.toFixed(2)} m. ` +
    `The input power increased steadily with increasing discharge. Based on the recorded characteristic curves, the Best Efficiency Point (BEP) occurred at Trial #${summary.bepTrialNumber}, achieving a peak efficiency of ${summary.maxEfficiencyPct.toFixed(2)}% at a discharge of ${(summary.bepDischargeM3s * 1000).toFixed(2)} L/s (${summary.bepDischargeM3s.toFixed(5)} m³/s), total head of ${summary.bepHeadM.toFixed(2)} m, and input power of ${summary.bepInputPowerW.toFixed(1)} W. ` +
    `Operating the pump near its Best Efficiency Point minimizes hydraulic losses, avoids excessive radial thrust and cavitation, and ensures optimal energy conversion.`
  );
}
