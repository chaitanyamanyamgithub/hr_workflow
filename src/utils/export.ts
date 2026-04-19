import type { WorkflowNode, WorkflowEdge } from '../types/workflow';

interface ExportPayload {
  version: number;
  name: string;
  exportedAt: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export function exportWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  name: string
): void {
  const payload: ExportPayload = {
    version: 1,
    name,
    exportedAt: new Date().toISOString(),
    nodes,
    edges,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/\s+/g, '_').toLowerCase()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importWorkflowFromJson(json: string): { nodes: WorkflowNode[]; edges: WorkflowEdge[]; name: string } | null {
  try {
    const payload = JSON.parse(json) as ExportPayload;
    if (!Array.isArray(payload.nodes) || !Array.isArray(payload.edges)) return null;
    return { nodes: payload.nodes, edges: payload.edges, name: payload.name || 'Imported Workflow' };
  } catch {
    return null;
  }
}
