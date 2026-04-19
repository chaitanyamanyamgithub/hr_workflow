import type { SimulateRequest, SimulateResponse } from '../types/workflow';

export async function postSimulate(payload: SimulateRequest): Promise<SimulateResponse> {
  try {
    const res = await fetch('/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error('Simulation fetch failed');
    }
    return await res.json();
  } catch (error) {
    console.warn('MSW interception failed for /simulate. Using local fallback simulation engine.', error);
    return localSimulationFallback(payload);
  }
}

// ─── Local Fallback Simulation ──────────────────────────────────────────────
// If MSW fails to intercept, we run an identical BFS simulation client-side
// to ensure the app never crashes or becomes completely unusable.
function localSimulationFallback({ nodes, edges }: SimulateRequest): SimulateResponse {
  if (!nodes || nodes.length === 0) throw new Error('No nodes in workflow');
  
  const adjacency: Record<string, string[]> = {};
  nodes.forEach((n) => (adjacency[n.id] = []));
  edges.forEach((e) => {
    if (adjacency[e.source]) adjacency[e.source].push(e.target);
  });

  const startNode = nodes.find((n) => n.type === 'start');
  if (!startNode) throw new Error('No start node found');

  const visited = new Set<string>();
  const queue = [startNode.id];
  const orderedIds: string[] = [];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    orderedIds.push(curr);
    (adjacency[curr] || []).forEach((next) => queue.push(next));
  }

  const steps = orderedIds.map((nodeId, index) => {
    const node = nodes.find((n) => n.id === nodeId)!;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = node.data as any;
    const label = data?.label || `Node ${index + 1}`;
    const type = node.type as 'start' | 'task' | 'approval' | 'automated' | 'end';
    const isApproval = type === 'approval';
    const isFailed = isApproval && Math.random() < 0.1;

    const messages: Record<string, string> = {
      start: `Workflow initiated: "${label}" triggered successfully`,
      task: `Task "${label}" assigned and in progress`,
      approval: isFailed ? `Approval "${label}" rejected — escalating` : `Approval "${label}" granted`,
      automated: `Automation "${data?.actionLabel || label}" executed without errors`,
      end: `Workflow "${label}" completed successfully`,
    };

    return {
      nodeId,
      nodeLabel: label,
      nodeType: type ?? 'task',
      status: isFailed ? 'failed' as const : 'success' as const,
      message: messages[type ?? 'task'] || `Step "${label}" processed`,
      timestamp: new Date(Date.now() + index * 800).toISOString(),
      duration: Math.floor(Math.random() * 600) + 200,
    };
  });

  return {
    success: true,
    steps,
    totalDuration: steps.reduce((acc, s) => acc + (s.duration || 0), 0),
  };
}
