import type { WorkflowNode, WorkflowEdge } from '../types/workflow';

interface URLPayload {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  name: string;
}

const PARAM = 'w';

export function encodeWorkflowToUrl(nodes: WorkflowNode[], edges: WorkflowEdge[], name: string): string {
  const payload: URLPayload = { nodes, edges, name };
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, encoded);
  return url.toString();
}

export function decodeWorkflowFromUrl(search: string): URLPayload | null {
  try {
    const params = new URLSearchParams(search);
    const encoded = params.get(PARAM);
    if (!encoded) return null;
    const json = decodeURIComponent(atob(encoded));
    return JSON.parse(json) as URLPayload;
  } catch {
    return null;
  }
}

export function copyUrlToClipboard(nodes: WorkflowNode[], edges: WorkflowEdge[], name: string): Promise<void> {
  const url = encodeWorkflowToUrl(nodes, edges, name);
  window.history.replaceState(null, '', url);
  return navigator.clipboard.writeText(url);
}
