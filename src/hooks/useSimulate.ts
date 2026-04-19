import { useCallback } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import { validateWorkflow } from '../utils/graphValidation';
import { postSimulate } from '../api/simulate';

/**
 * useSimulate — orchestrates full simulation flow:
 * validate → POST /simulate → replay steps with live canvas highlights
 */
export function useSimulate() {
  const {
    nodes, edges,
    setIsSimulating, setSimulationLog, setActiveSimNodeId,
    setValidationErrors, clearValidationErrors, clearSimulation,
  } = useWorkflowStore();

  const runSimulation = useCallback(async (): Promise<string | null> => {
    clearValidationErrors();
    clearSimulation();

    // Step 1 — Validate
    const result = validateWorkflow(nodes, edges);
    if (!result.valid) {
      setValidationErrors([...result.errors, ...result.warnings]);
      return null; // invalid — caller should show simulation panel
    }

    setIsSimulating(true);

    try {
      // Step 2 — Call MSW mock API
      const response = await postSimulate({ nodes, edges });
      const steps = response.steps;

      // Step 3 — Replay with live highlights (600ms per step)
      const pending = steps.map((s) => ({ ...s, status: 'pending' as const }));
      setSimulationLog(pending);

      for (let i = 0; i < steps.length; i++) {
        await delay(120);
        setActiveSimNodeId(steps[i].nodeId);

        setSimulationLog(
          steps.map((s, idx) => ({
            ...s,
            status: idx < i ? s.status : idx === i ? ('running' as const) : ('pending' as const),
          }))
        );

        await delay(650);

        setSimulationLog(
          steps.map((s, idx) => ({
            ...s,
            status: idx <= i ? s.status : ('pending' as const),
          }))
        );
      }

      setActiveSimNodeId(null);
      return null;
    } catch (err) {
      return (err as Error).message || 'Simulation failed';
    } finally {
      setIsSimulating(false);
      setActiveSimNodeId(null);
    }
  }, [nodes, edges, clearValidationErrors, clearSimulation, setIsSimulating,
      setSimulationLog, setActiveSimNodeId, setValidationErrors]);

  return { runSimulation };
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}
