import React from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { PROCEDURE_STEPS } from '../data/educationalContent';
import type {
  ObservationRow,
  ProcedureState,
  SectionId,
  SimulationState,
} from '../types/lab';

interface ProcedureProps {
  procedureState: ProcedureState;
  sim: SimulationState;
  observations: ObservationRow[];
  onUpdateProcedure: (patch: Partial<ProcedureState>) => void;
  onAcknowledgeSafety: () => void;
  onNavigate: (section: SectionId) => void;
}

export const Procedure: React.FC<ProcedureProps> = ({
  procedureState,
  sim,
  observations,
  onUpdateProcedure,
  onAcknowledgeSafety,
  onNavigate,
}) => {
  const { currentStep, completedSteps, inspectedComponents, setupChecklist, shutdownChecklist } =
    procedureState;

  const isSetupComplete =
    setupChecklist.sumpChecked &&
    setupChecklist.pipesInspected &&
    setupChecklist.gaugesZeroed &&
    setupChecklist.suctionValveChecked &&
    setupChecklist.deliveryValvePositioned &&
    sim.safetyAcknowledged;

  const isShutdownComplete =
    shutdownChecklist.deliveryClosedBeforeStop &&
    shutdownChecklist.motorStopped &&
    shutdownChecklist.tankDrained &&
    !sim.isRunning;

  const canCompleteStep = (stepNum: number): { allowed: boolean; reason: string } => {
    switch (stepNum) {
      case 1:
        return inspectedComponents.length >= 1
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: 'Inspect at least 1 component in the Apparatus Viewer (or mark familiarized below after viewing).',
            };
      case 2:
        return isSetupComplete
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: 'Complete all 5 pre-start setup checks and acknowledge safety rules.',
            };
      case 3:
        return sim.isPrimed
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: 'Complete priming in the Virtual Pump Simulation first.',
            };
      case 4:
        return sim.isRunning && sim.isPrimed
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: 'Start the pump motor in the Virtual Pump Simulation.',
            };
      case 5:
        return observations.length >= 1
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: 'Record at least 1 initial trial into the Observation Table.',
            };
      case 6:
        return observations.length >= 5
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: `Record at least 5 trials across varying delivery valve openings (currently ${observations.length}/5).`,
            };
      case 7:
        return observations.length >= 5
          ? { allowed: true, reason: '' }
          : { allowed: false, reason: 'Requires at least 5 recorded trials.' };
      case 8:
        return observations.length >= 5
          ? { allowed: true, reason: '' }
          : { allowed: false, reason: 'Requires verified observation trials.' };
      case 9:
        return observations.length >= 5
          ? { allowed: true, reason: '' }
          : { allowed: false, reason: 'Requires at least 5 trials to plot characteristic curves.' };
      case 10:
        return isShutdownComplete
          ? { allowed: true, reason: '' }
          : {
              allowed: false,
              reason: 'Stop the motor and verify all 3 safe shutdown checks.',
            };
      default:
        return { allowed: true, reason: '' };
    }
  };

  const handleCompleteStep = (stepNum: number) => {
    const check = canCompleteStep(stepNum);
    if (!check.allowed) return;
    const nextCompleted = completedSteps.includes(stepNum)
      ? completedSteps
      : [...completedSteps, stepNum];
    const nextCurrent = Math.min(10, Math.max(currentStep, stepNum + 1));
    onUpdateProcedure({
      completedSteps: nextCompleted,
      currentStep: nextCurrent,
    });
  };

  const handleStepAction = (stepNum: number) => {
    if (stepNum === 1) onNavigate('apparatus');
    else if (stepNum >= 3 && stepNum <= 6) onNavigate('simulation');
    else if (stepNum === 7) onNavigate('observations');
    else if (stepNum === 8) onNavigate('calculations');
    else if (stepNum === 9) onNavigate('curves');
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div>
            <p className="text-xs font-semibold text-teal-700">
              Guided Locked-Step Laboratory Workflow
            </p>
            <h1 className="text-2xl font-bold text-navy-900">
              Experimental Procedure (10 Stages)
            </h1>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-navy-900">
            Completed: {completedSteps.length} / 10 Steps
          </span>
        </div>
        <p className="text-sm text-slate-600">
          Complete each stage sequentially. Locked stages unlock automatically as soon as the preceding stage requirements are satisfied.
        </p>
      </section>

      <div className="space-y-4">
        {PROCEDURE_STEPS.map((item) => {
          const isCompleted = completedSteps.includes(item.step);
          const isUnlocked = item.step <= currentStep || isCompleted;
          const readiness = canCompleteStep(item.step);

          return (
            <section
              key={item.step}
              className={`bg-white border rounded-lg p-5 transition-colors ${
                isCompleted
                  ? 'border-teal-300'
                  : isUnlocked
                  ? 'border-navy-700'
                  : 'border-slate-200 opacity-75'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2.5">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
                    ) : !isUnlocked ? (
                      <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-navy-900 text-white text-xs font-mono flex items-center justify-center shrink-0">
                        {item.step}
                      </span>
                    )}
                    <h2 className="text-base font-bold text-navy-900">
                      Step {item.step}: {item.title}
                    </h2>
                    <span className="text-xs font-medium text-slate-500">
                      {isCompleted ? '· Completed' : isUnlocked ? '· Active' : '· Locked'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed pl-7">
                    {item.instruction}
                  </p>

                  {/* Interactive Setup Checklist inside Step 2 */}
                  {item.step === 2 && isUnlocked && (
                    <div className="pl-7 pt-2 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md p-3">
                        {[
                          ['sumpChecked', 'Water storage sump level verified'],
                          ['pipesInspected', 'Suction & delivery joints inspected for air tightness'],
                          ['gaugesZeroed', 'Vacuum & delivery gauges inspected at zero datum'],
                          ['suctionValveChecked', 'Suction isolation valve confirmed fully OPEN'],
                          ['deliveryValvePositioned', 'Delivery control valve set to starting position (25–35%)'],
                        ].map(([key, label]) => (
                          <label key={key} className="flex items-center gap-2 cursor-pointer text-slate-700">
                            <input
                              type="checkbox"
                              checked={setupChecklist[key as keyof typeof setupChecklist]}
                              onChange={(e) =>
                                onUpdateProcedure({
                                  setupChecklist: {
                                    ...setupChecklist,
                                    [key]: e.target.checked,
                                  },
                                })
                              }
                              className="accent-teal-600"
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                        <label className="flex items-center gap-2 cursor-pointer text-navy-900 font-semibold">
                          <input
                            type="checkbox"
                            checked={sim.safetyAcknowledged}
                            onChange={onAcknowledgeSafety}
                            className="accent-navy-900"
                          />
                          <span>Laboratory safety precautions acknowledged</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* Interactive Shutdown Checklist inside Step 10 */}
                  {item.step === 10 && isUnlocked && (
                    <div className="pl-7 pt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md p-3">
                        {[
                          ['deliveryClosedBeforeStop', 'Delivery valve closed before motor off'],
                          ['motorStopped', 'Electric motor stopped safely'],
                          ['tankDrained', 'Measuring tank drained to sump'],
                        ].map(([key, label]) => (
                          <label key={key} className="flex items-center gap-2 cursor-pointer text-slate-700">
                            <input
                              type="checkbox"
                              checked={shutdownChecklist[key as keyof typeof shutdownChecklist]}
                              onChange={(e) =>
                                onUpdateProcedure({
                                  shutdownChecklist: {
                                    ...shutdownChecklist,
                                    [key]: e.target.checked,
                                  },
                                })
                              }
                              className="accent-teal-600"
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {isUnlocked && !isCompleted && !readiness.allowed && (
                    <p className="text-xs text-amber-700 pl-7 font-medium">
                      Requirement: {readiness.reason}
                    </p>
                  )}
                </div>

                {isUnlocked && (
                  <div className="flex flex-wrap items-center gap-2 pl-7 md:pl-0 shrink-0">
                    {item.step !== 2 && item.step !== 10 && (
                      <button
                        type="button"
                        onClick={() => handleStepAction(item.step)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        {item.actionLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {!isCompleted && (
                      <button
                        type="button"
                        disabled={!readiness.allowed}
                        onClick={() => handleCompleteStep(item.step)}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-teal-600 text-white hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-500 transition-colors whitespace-nowrap"
                      >
                        Mark Step Complete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
