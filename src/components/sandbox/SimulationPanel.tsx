import React, { useCallback, useState } from 'react';
import { X, Play, CheckCircle, XCircle, Loader2, AlertTriangle, Info, ChevronRight } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { validateWorkflow } from '../../utils/graphValidation';
import { postSimulate } from '../../api/simulate';
import type { SimulateStep, ValidationError } from '../../types/workflow';

const STATUS_ICON: Record<string, React.ReactNode> = {
  success: <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />,
  failed: <XCircle size={14} className="text-red-400 flex-shrink-0" />,
  running: <Loader2 size={14} className="text-blue-400 animate-spin flex-shrink-0" />,
  pending: <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-600 flex-shrink-0" />,
  skipped: <div className="w-3.5 h-3.5 rounded-full bg-slate-700 flex-shrink-0" />,
};

const STATUS_BADGE: Record<string, string> = {
  success: 'bg-emerald-500/20 text-emerald-400 border-emerald-600/40',
  failed: 'bg-red-500/20 text-red-400 border-red-600/40',
  running: 'bg-blue-500/20 text-blue-400 border-blue-600/40 animate-pulse',
  pending: 'bg-slate-800 text-slate-500 border-slate-700',
  skipped: 'bg-slate-800 text-slate-600 border-slate-700',
};

const TYPE_COLOR: Record<string, string> = {
  start: 'text-emerald-400',
  task: 'text-blue-400',
  approval: 'text-orange-400',
  automated: 'text-violet-400',
  end: 'text-slate-400',
};

export const SimulationPanel: React.FC = () => {
  const {
    nodes, edges, simulationOpen, setSimulationOpen,
    setValidationErrors, clearValidationErrors,
    setIsSimulating, setSimulationLog, setActiveSimNodeId,
    simulationLog, isSimulating, clearSimulation, setSelectedNodeId,
  } = useWorkflowStore();

  const [validationResult, setValidationResult] = useState<{ errors: ValidationError[]; warnings: ValidationError[] } | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  const runValidation = useCallback(() => {
    clearValidationErrors();
    const result = validateWorkflow(nodes, edges);
    setValidationResult({ errors: result.errors, warnings: result.warnings });
    if (!result.valid) {
      setValidationErrors([...result.errors, ...result.warnings]);
    }
    return result.valid;
  }, [nodes, edges, clearValidationErrors, setValidationErrors]);

  const runSimulation = useCallback(async () => {
    const valid = runValidation();
    if (!valid) return;

    setSimError(null);
    clearSimulation();
    setIsSimulating(true);

    try {
      const response = await postSimulate({ nodes, edges });
      const steps = response.steps;

      // Stream steps with delay for live highlighting
      const displayedSteps: SimulateStep[] = steps.map((s) => ({ ...s, status: 'pending' as const }));
      setSimulationLog(displayedSteps);

      for (let i = 0; i < steps.length; i++) {
        await new Promise((r) => setTimeout(r, 100));
        setActiveSimNodeId(steps[i].nodeId);

        // Mark step as running
        setSimulationLog(steps.map((s, idx) => ({
          ...s,
          status: idx < i ? s.status : idx === i ? 'running' : 'pending',
        })));

        await new Promise((r) => setTimeout(r, 600));

        // Mark step as done
        setSimulationLog(steps.map((s, idx) => ({
          ...s,
          status: idx <= i ? s.status : 'pending',
        })));
      }

      setActiveSimNodeId(null);
    } catch (err) {
      setSimError((err as Error).message || 'Simulation failed');
    } finally {
      setIsSimulating(false);
      setActiveSimNodeId(null);
    }
  }, [nodes, edges, runValidation, clearSimulation, setIsSimulating, setSimulationLog, setActiveSimNodeId]);

  if (!simulationOpen) return null;

  const successCount = simulationLog.filter((s) => s.status === 'success').length;
  const failCount = simulationLog.filter((s) => s.status === 'failed').length;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSimulationOpen(false)} />

      {/* Panel */}
      <div className="relative w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
              <Play size={15} className="text-blue-400 fill-blue-400 ml-0.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Workflow Simulator</h2>
              <p className="text-[11px] text-slate-500">{nodes.length} nodes · {edges.length} edges</p>
            </div>
          </div>
          <button onClick={() => setSimulationOpen(false)} className="text-slate-500 hover:text-slate-300 hover:bg-slate-800 w-7 h-7 rounded-lg flex items-center justify-center transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Validation result */}
          {validationResult && (
            <div className="space-y-2">
              {validationResult.errors.map((err, i) => (
                <div key={i} className="flex items-start gap-2.5 bg-red-950/40 border border-red-800/50 rounded-xl px-3 py-2.5">
                  <XCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-red-300">{err.message}</p>
                    {err.nodeId && (
                      <button
                        onClick={() => { setSelectedNodeId(err.nodeId!); setSimulationOpen(false); }}
                        className="text-[10px] text-red-400 hover:text-red-300 mt-0.5 flex items-center gap-1 transition-colors"
                      >
                        Jump to node <ChevronRight size={10} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {validationResult.warnings.map((warn, i) => (
                <div key={i} className="flex items-start gap-2.5 bg-amber-950/40 border border-amber-800/50 rounded-xl px-3 py-2.5">
                  <AlertTriangle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-amber-300">{warn.message}</p>
                    {warn.nodeId && (
                      <button
                        onClick={() => { setSelectedNodeId(warn.nodeId!); setSimulationOpen(false); }}
                        className="text-[10px] text-amber-400 hover:text-amber-300 mt-0.5 flex items-center gap-1 transition-colors"
                      >
                        Jump to node <ChevronRight size={10} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {validationResult.errors.length === 0 && validationResult.warnings.length === 0 && (
                <div className="flex items-center gap-2 bg-emerald-950/40 border border-emerald-800/50 rounded-xl px-3 py-2.5">
                  <CheckCircle size={14} className="text-emerald-400" />
                  <p className="text-xs text-emerald-300">Workflow is valid — ready to simulate</p>
                </div>
              )}
            </div>
          )}

          {/* Sim error */}
          {simError && (
            <div className="flex items-center gap-2 bg-red-950/40 border border-red-800/50 rounded-xl px-3 py-2.5">
              <XCircle size={14} className="text-red-400" />
              <p className="text-xs text-red-300">{simError}</p>
            </div>
          )}

          {/* Simulation log */}
          {simulationLog.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Execution Log</h3>
                {!isSimulating && (
                  <div className="flex gap-2 text-[10px]">
                    <span className="text-emerald-400">{successCount} passed</span>
                    {failCount > 0 && <span className="text-red-400">{failCount} failed</span>}
                  </div>
                )}
              </div>
              {simulationLog.map((step, index) => (
                <div
                  key={step.nodeId}
                  className={`flex items-start gap-3 rounded-xl px-3 py-2.5 border transition-all duration-300
                    ${step.status === 'running' ? 'bg-blue-950/40 border-blue-800/50' :
                      step.status === 'success' ? 'bg-slate-900/60 border-slate-800/40' :
                      step.status === 'failed' ? 'bg-red-950/30 border-red-800/30' :
                      'bg-slate-900/30 border-slate-800/20'}`}
                >
                  <div className="mt-0.5">{STATUS_ICON[step.status]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-semibold ${TYPE_COLOR[step.nodeType] || 'text-slate-400'}`}>
                        {step.nodeLabel}
                      </span>
                      <span className={`text-[10px] border px-1.5 py-0.5 rounded-full ${STATUS_BADGE[step.status]}`}>
                        {step.status}
                      </span>
                      {step.duration && step.status !== 'pending' && step.status !== 'running' && (
                        <span className="text-[10px] text-slate-600">{step.duration}ms</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{step.message}</p>
                  </div>
                  <span className="text-[9px] text-slate-700 flex-shrink-0">
                    #{String(index + 1).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {simulationLog.length === 0 && !validationResult && (
            <div className="text-center py-8">
              <Info size={32} className="text-slate-700 mx-auto mb-3" />
              <p className="text-sm text-slate-500">Click "Validate" to check your workflow</p>
              <p className="text-xs text-slate-600 mt-1">or "Run Simulation" to validate and execute</p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex gap-3 p-4 border-t border-slate-800/80">
          <button
            onClick={runValidation}
            disabled={isSimulating}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700
                       border border-slate-700 text-slate-300 text-xs font-medium py-2.5 rounded-xl
                       transition-colors disabled:opacity-50"
          >
            <CheckCircle size={13} /> Validate Only
          </button>
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-violet-600
                       hover:from-blue-500 hover:to-violet-500 text-white text-xs font-semibold py-2.5
                       rounded-xl transition-all disabled:opacity-60 shadow-lg shadow-blue-900/40"
          >
            {isSimulating ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} className="fill-white" />}
            {isSimulating ? 'Running…' : 'Run Simulation'}
          </button>
        </div>
      </div>
    </div>
  );
};
