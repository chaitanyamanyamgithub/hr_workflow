import { http, HttpResponse, delay } from 'msw';
import { AUTOMATION_ACTIONS } from './data';
import type { SimulateRequest, SimulateStep } from '../types/workflow';

export const handlers = [
  // ─── GET /automations ────────────────────────────────────────────────────
  http.get('/automations', async () => {
    await delay(300);
    return HttpResponse.json(AUTOMATION_ACTIONS);
  }),

  // ─── POST /simulate ──────────────────────────────────────────────────────
  http.post('/simulate', async ({ request }) => {
    await delay(400);
    const body = (await request.json()) as SimulateRequest;
    const { nodes, edges } = body;

    if (!nodes || nodes.length === 0) {
      return HttpResponse.json({ message: 'No nodes in workflow' }, { status: 400 });
    }

    // Build adjacency for ordered traversal
    const adjacency: Record<string, string[]> = {};
    nodes.forEach((n) => (adjacency[n.id] = []));
    edges.forEach((e) => {
      if (adjacency[e.source]) adjacency[e.source].push(e.target);
    });

    const startNode = nodes.find((n) => n.type === 'start');
    if (!startNode) {
      return HttpResponse.json({ message: 'No start node found' }, { status: 400 });
    }

    // BFS traversal order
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

    const steps: SimulateStep[] = orderedIds.map((nodeId, index) => {
      const node = nodes.find((n) => n.id === nodeId)!;
      const data = node.data as { label?: string; actionLabel?: string };
      const label = data?.label || `Node ${index + 1}`;
      const type = node.type as SimulateStep['nodeType'];
      const isApproval = type === 'approval';
      const isFailed = isApproval && Math.random() < 0.1; // 10% chance approvals fail

      const messages: Record<string, string> = {
        start: `Workflow initiated: "${label}" triggered successfully`,
        task: `Task "${label}" assigned and in progress`,
        approval: isFailed
          ? `Approval "${label}" rejected — escalating`
          : `Approval "${label}" granted by designated approver`,
        automated: `Automation "${data?.actionLabel || label}" executed without errors`,
        end: `Workflow "${label}" completed successfully — all steps processed`,
      };

      return {
        nodeId,
        nodeLabel: label,
        nodeType: type ?? 'task',
        status: isFailed ? 'failed' : 'success',
        message: messages[type ?? 'task'] || `Step "${label}" processed`,
        timestamp: new Date(Date.now() + index * 800).toISOString(),
        duration: Math.floor(Math.random() * 600) + 200,
      };
    });

    return HttpResponse.json({
      success: true,
      steps,
      totalDuration: steps.reduce((acc, s) => acc + (s.duration || 0), 0),
    });
  }),
];
