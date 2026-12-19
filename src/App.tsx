import React, { useEffect, useMemo, useState } from 'react';
import { AboutLab } from './components/AboutLab';
import { ApparatusViewer } from './components/ApparatusViewer';
import { CalculationPanel } from './components/CalculationPanel';
import { CharacteristicCurves } from './components/CharacteristicCurves';
import { Dashboard } from './components/Dashboard';
import { ExperimentHistory } from './components/ExperimentHistory';
import { ExperimentIntroduction } from './components/ExperimentIntroduction';
import { Header } from './components/Header';
import { LearningResources } from './components/LearningResources';
import { Objectives } from './components/Objectives';
import { ObservationTable } from './components/ObservationTable';
import { Procedure } from './components/Procedure';
import { PumpSimulation } from './components/PumpSimulation';
import { ReportGenerator } from './components/ReportGenerator';
import { ResultsConclusion } from './components/ResultsConclusion';
import { Sidebar } from './components/Sidebar';
import { Theory } from './components/Theory';
import { VivaSection } from './components/VivaSection';
import type {
  ObservationRow,
  ProcedureState,
  PumpDesignConfig,
  SavedExperimentSession,
  SectionId,
  SimulationState,
  StudentInfo,
} from './types/lab';
import {
  DEFAULT_PUMP_DESIGN,
  DEFAULT_SIMULATION_STATE,
  computeLiveTelemetry,
  computeResultsSummary,
  recalculateObservationRow,
} from './utils/hydraulicCalculations';
import {
  DEFAULT_AIM_TEXT,
  DEFAULT_PROCEDURE_STATE,
  DEFAULT_STUDENT_INFO,
  clearActiveLabState,
  clearAllExperimentHistory,
  deleteExperimentFromHistory,
  loadActiveLabState,
  loadExperimentHistory,
  saveActiveLabState,
  saveExperimentToHistory,
} from './utils/storageAndExport';

export default function App() {
  const initialPersisted = useMemo(() => loadActiveLabState(), []);

  const [activeSection, setActiveSection] = useState<SectionId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [studentInfo, setStudentInfo] = useState<StudentInfo>(
    initialPersisted?.studentInfo || DEFAULT_STUDENT_INFO
  );
  const [designConfig, setDesignConfig] = useState<PumpDesignConfig>(
    initialPersisted?.designConfig || DEFAULT_PUMP_DESIGN
  );
  const [observations, setObservations] = useState<ObservationRow[]>(
    initialPersisted?.observations || []
  );
  const [procedureState, setProcedureState] = useState<ProcedureState>(
    initialPersisted?.procedureState || DEFAULT_PROCEDURE_STATE
  );
  const [aimText, setAimText] = useState<string>(
    initialPersisted?.aimText || DEFAULT_AIM_TEXT
  );
  const [conclusionText, setConclusionText] = useState<string>(
    initialPersisted?.conclusionText || ''
  );
  const [simState, setSimState] = useState<SimulationState>(() => ({
    ...DEFAULT_SIMULATION_STATE,
    safetyAcknowledged: initialPersisted?.safetyAcknowledged || false,
  }));

  const [historySessions, setHistorySessions] = useState<SavedExperimentSession[]>(
    () => loadExperimentHistory()
  );

  const telemetry = useMemo(
    () => computeLiveTelemetry(simState, designConfig),
    [simState, designConfig]
  );

  const resultsSummary = useMemo(
    () => computeResultsSummary(observations),
    [observations]
  );

  // Persist active workspace to LocalStorage
  useEffect(() => {
    saveActiveLabState({
      studentInfo,
      designConfig,
      observations,
      procedureState,
      aimText,
      conclusionText,
      safetyAcknowledged: simState.safetyAcknowledged,
    });
  }, [
    studentInfo,
    designConfig,
    observations,
    procedureState,
    aimText,
    conclusionText,
    simState.safetyAcknowledged,
  ]);

  // Volumetric measuring tank stopwatch timer tick (100ms interval when collecting)
  useEffect(() => {
    if (!simState.tankCollecting) return;
    if (!simState.isRunning || !simState.isPrimed || telemetry.dischargeLps <= 0.001) {
      return;
    }

    const interval = window.setInterval(() => {
      setSimState((prev) => {
        if (!prev.tankCollecting || !prev.isRunning || !prev.isPrimed) return prev;
        const dt = 0.1;
        const nextTime = prev.tankElapsedSec + dt;
        const nextVol = prev.tankCollectedLiters + telemetry.dischargeLps * dt;
        if (nextVol >= prev.tankTargetLiters) {
          const exactTime =
            prev.tankTargetLiters / Math.max(0.001, telemetry.dischargeLps);
          return {
            ...prev,
            tankCollecting: false,
            tankCollectedLiters: prev.tankTargetLiters,
            tankElapsedSec: Number(exactTime.toFixed(2)),
          };
        }
        return {
          ...prev,
          tankElapsedSec: Number(nextTime.toFixed(2)),
          tankCollectedLiters: Number(nextVol.toFixed(2)),
        };
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    simState.tankCollecting,
    simState.isRunning,
    simState.isPrimed,
    telemetry.dischargeLps,
  ]);

  const handleUpdateSim = (patch: Partial<SimulationState>) => {
    setSimState((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateDesign = (patch: Partial<PumpDesignConfig>) => {
    setDesignConfig((prev) => {
      const next = { ...prev, ...patch };
      setObservations((rows) => rows.map((r) => recalculateObservationRow(r, next)));
      return next;
    });
  };

  const handleInspectComponent = (id: string) => {
    setProcedureState((prev) => {
      if (prev.inspectedComponents.includes(id)) return prev;
      return {
        ...prev,
        inspectedComponents: [...prev.inspectedComponents, id],
      };
    });
  };

  const handleRecordTrial = () => {
    const nextNum =
      observations.length > 0
        ? Math.max(...observations.map((o) => o.trialNumber)) + 1
        : 1;

    // Use timed volumetric tank reading if collected, otherwise compute exact collection time for target volume
    const hasTankReading =
      simState.tankCollectedLiters >= 0.5 && simState.tankElapsedSec > 0.1;

    const volL = hasTankReading
      ? simState.tankCollectedLiters
      : telemetry.dischargeLps > 0.01
      ? simState.tankTargetLiters
      : 0;

    const timeS = hasTankReading
      ? simState.tankElapsedSec
      : telemetry.dischargeLps > 0.01
      ? Number((simState.tankTargetLiters / telemetry.dischargeLps).toFixed(2))
      : 60;

    const activePowerW =
      designConfig.inputPowerMode === 'electrical'
        ? telemetry.electricalPowerW
        : telemetry.shaftPowerW;

    const newRow = recalculateObservationRow(
      {
        id: `trial-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trialNumber: nextNum,
        speedRpm: simState.speedRpm,
        suctionPressureKpa: Number(telemetry.suctionPressureKpa.toFixed(2)),
        deliveryPressureKpa: Number(telemetry.deliveryPressureKpa.toFixed(2)),
        collectionVolumeL: Number(volL.toFixed(2)),
        collectionTimeS: Number(timeS.toFixed(2)),
        inputPowerW: Number(activePowerW.toFixed(1)),
        inputPowerMode: designConfig.inputPowerMode,
        waterTempC: simState.waterTempC,
        deliveryValvePct: simState.deliveryValvePct,
        timestamp: new Date().toISOString(),
        isManualEdit: false,
      },
      designConfig
    );

    setObservations((prev) => [...prev, newRow]);
  };

  const handleResetExperiment = () => {
    setSimState({
      ...DEFAULT_SIMULATION_STATE,
      safetyAcknowledged: simState.safetyAcknowledged,
    });
  };

  const handleFullResetLab = () => {
    clearActiveLabState();
    setSimState(DEFAULT_SIMULATION_STATE);
    setObservations([]);
    setProcedureState(DEFAULT_PROCEDURE_STATE);
    setDesignConfig(DEFAULT_PUMP_DESIGN);
    setConclusionText('');
    setAimText(DEFAULT_AIM_TEXT);
  };

  const handleSaveSessionToHistory = (customTitle?: string) => {
    const session: SavedExperimentSession = {
      id: `session-${Date.now()}`,
      savedAt: new Date().toISOString(),
      title:
        customTitle ||
        `Centrifugal Pump Run (${observations.length} trials · ${new Date().toLocaleDateString()})`,
      studentInfo,
      designConfig,
      observations,
      procedureState,
      aimText,
      conclusionText,
      resultsSummary,
    };
    setHistorySessions(saveExperimentToHistory(session));
  };

  const handleLoadSession = (session: SavedExperimentSession) => {
    setStudentInfo(session.studentInfo);
    setDesignConfig(session.designConfig);
    setObservations(session.observations);
    setProcedureState(session.procedureState);
    setAimText(session.aimText);
    setConclusionText(session.conclusionText);
    setActiveSection('observations');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        completedStepsCount={procedureState.completedSteps.length}
        trialCount={observations.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          isRunning={simState.isRunning && simState.isPrimed}
          trialCount={observations.length}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <Dashboard
              sim={simState}
              telemetry={telemetry}
              procedureState={procedureState}
              resultsSummary={resultsSummary}
              onStartExperiment={() => setActiveSection('procedure')}
              onResumeExperiment={() => setActiveSection('simulation')}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'introduction' && (
            <ExperimentIntroduction onNavigate={setActiveSection} />
          )}

          {activeSection === 'objectives' && (
            <Objectives onNavigate={setActiveSection} />
          )}

          {activeSection === 'theory' && (
            <Theory onNavigate={setActiveSection} />
          )}

          {activeSection === 'apparatus' && (
            <ApparatusViewer
              sim={simState}
              telemetry={telemetry}
              inspectedComponents={procedureState.inspectedComponents}
              onInspectComponent={handleInspectComponent}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'procedure' && (
            <Procedure
              procedureState={procedureState}
              sim={simState}
              observations={observations}
              onUpdateProcedure={(patch) =>
                setProcedureState((prev) => ({ ...prev, ...patch }))
              }
              onAcknowledgeSafety={() =>
                handleUpdateSim({ safetyAcknowledged: !simState.safetyAcknowledged })
              }
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'simulation' && (
            <PumpSimulation
              sim={simState}
              design={designConfig}
              telemetry={telemetry}
              observations={observations}
              onUpdateSim={handleUpdateSim}
              onUpdateDesign={handleUpdateDesign}
              onRecordTrial={handleRecordTrial}
              onResetExperiment={handleResetExperiment}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'observations' && (
            <ObservationTable
              observations={observations}
              design={designConfig}
              studentInfo={studentInfo}
              onAddManualTrial={(row) => setObservations((prev) => [...prev, row])}
              onUpdateRow={(updated) =>
                setObservations((prev) =>
                  prev.map((r) => (r.id === updated.id ? updated : r))
                )
              }
              onDeleteRow={(id) =>
                setObservations((prev) => prev.filter((r) => r.id !== id))
              }
              onResetTable={() => setObservations([])}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'calculations' && (
            <CalculationPanel
              observations={observations}
              design={designConfig}
              liveTelemetry={telemetry}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'curves' && (
            <CharacteristicCurves
              observations={observations}
              design={designConfig}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'results' && (
            <ResultsConclusion
              summary={resultsSummary}
              conclusionText={conclusionText}
              onUpdateConclusion={setConclusionText}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'viva' && (
            <VivaSection onNavigate={setActiveSection} />
          )}

          {activeSection === 'report' && (
            <ReportGenerator
              studentInfo={studentInfo}
              onUpdateStudentInfo={(patch) =>
                setStudentInfo((prev) => ({ ...prev, ...patch }))
              }
              aimText={aimText}
              onUpdateAim={setAimText}
              conclusionText={conclusionText}
              onUpdateConclusion={setConclusionText}
              observations={observations}
              design={designConfig}
              resultsSummary={resultsSummary}
              onSaveToHistory={() => handleSaveSessionToHistory()}
            />
          )}

          {activeSection === 'history' && (
            <ExperimentHistory
              sessions={historySessions}
              currentTrialCount={observations.length}
              onSaveCurrentSession={handleSaveSessionToHistory}
              onLoadSession={handleLoadSession}
              onDeleteSession={(id) =>
                setHistorySessions(deleteExperimentFromHistory(id))
              }
              onClearAllHistory={() => {
                clearAllExperimentHistory();
                setHistorySessions([]);
              }}
              onResetCurrentLab={handleFullResetLab}
            />
          )}

          {activeSection === 'resources' && <LearningResources />}

          {activeSection === 'about' && <AboutLab />}
        </main>
      </div>
    </div>
  );
}
