import type { WorkflowNode, WorkflowEdge, ValidationError, ValidationResult } from '../types/workflow';

// ─── DFS Cycle Detection ──────────────────────────────────────────────────────
function hasCycle(nodes: WorkflowNode[], edges: WorkflowEdge[]): string[] {
  const adjacency: Record<string, string[]> = {};
  nodes.forEach((n) => (adjacency[n.id] = []));
  edges.forEach((e) => {
    if (adjacency[e.source]) adjacency[e.source].push(e.target);
  });

  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color: Record<string, number> = {};
  nodes.forEach((n) => (color[n.id] = WHITE));

  const cycleNodeIds: string[] = [];

  function dfs(nodeId: string): boolean {
    color[nodeId] = GRAY;
    for (const neighbor of adjacency[nodeId] || []) {
      if (color[neighbor] === GRAY) {
        cycleNodeIds.push(nodeId, neighbor);
        return true;
      }
      if (color[neighbor] === WHITE && dfs(neighbor)) return true;
    }
    color[nodeId] = BLACK;
    return false;
  }

  for (const node of nodes) {
    if (color[node.id] === WHITE) dfs(node.id);
  }

  return [...new Set(cycleNodeIds)];
}

// ─── Reachability (BFS from start) ───────────────────────────────────────────
function getReachableIds(nodes: WorkflowNode[], edges: WorkflowEdge[]): Set<string> {
  const startNode = nodes.find((n) => n.type === 'start');
  if (!startNode) return new Set();

  const adjacency: Record<string, string[]> = {};
  nodes.forEach((n) => (adjacency[n.id] = []));
  edges.forEach((e) => {
    if (adjacency[e.source]) adjacency[e.source].push(e.target);
  });

  const visited = new Set<string>();
  const queue = [startNode.id];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (visited.has(curr)) continue;
    visited.add(curr);
    (adjacency[curr] || []).forEach((next) => queue.push(next));
  }
  return visited;
}

// ─── Required Field Checks ───────────────────────────────────────────────────
function checkRequiredFields(node: WorkflowNode): string | null {
  const data = node.data as Record<string, unknown>;
  switch (node.type) {
    case 'task':
      if (!data.label || String(data.label).trim() === '') return 'Task node must have a title';
      break;
    case 'approval':
      if (!data.approverRole) return 'Approval node must have an approver role';
      break;
    case 'automated':
      if (!data.actionId) return 'Automated node must have an action selected';
      break;
    case 'start':
    case 'end':
      if (!data.label || String(data.label).trim() === '') return 'Node must have a title';
      break;
  }
  return null;
}

// ─── Main Validation Function ─────────────────────────────────────────────────
export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  if (nodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow is empty — add at least a Start and End node' });
    return { valid: false, errors, warnings };
  }

  // 1. Must have exactly one Start node
  const startNodes = nodes.filter((n) => n.type === 'start');
  if (startNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have a Start node' });
  } else if (startNodes.length > 1) {
    startNodes.forEach((n) =>
      errors.push({ nodeId: n.id, type: 'error', message: 'Only one Start node is allowed' })
    );
  }

  // 2. Must have at least one End node
  const endNodes = nodes.filter((n) => n.type === 'end');
  if (endNodes.length === 0) {
    errors.push({ type: 'error', message: 'Workflow must have at least one End node' });
  }

  // 3. Check for cycles
  const cycleNodeIds = hasCycle(nodes, edges);
  cycleNodeIds.forEach((nid) => {
    errors.push({ nodeId: nid, type: 'error', message: 'This node is part of a circular loop' });
  });

  // 4. Orphaned / unreachable nodes
  if (startNodes.length === 1) {
    const reachable = getReachableIds(nodes, edges);
    nodes.forEach((n) => {
      if (!reachable.has(n.id)) {
        warnings.push({
          nodeId: n.id,
          type: 'warning',
          message: `Node "${(n.data as Record<string, unknown>).label || n.type}" is not reachable from the Start node`,
        });
      }
    });
  }

  // 5. Required fields
  nodes.forEach((n) => {
    const msg = checkRequiredFields(n);
    if (msg) errors.push({ nodeId: n.id, type: 'error', message: msg });
  });

  // 6. Nodes with no outbound edges (except End)
  const nodesWithOutEdge = new Set(edges.map((e) => e.source));
  nodes
    .filter((n) => n.type !== 'end' && !nodesWithOutEdge.has(n.id))
    .forEach((n) => {
      warnings.push({
        nodeId: n.id,
        type: 'warning',
        message: `"${(n.data as Record<string, unknown>).label || n.type}" has no outgoing connection`,
      });
    });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
