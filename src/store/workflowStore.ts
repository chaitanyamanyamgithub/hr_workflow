import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import type { NodeChange, EdgeChange, Connection } from '@xyflow/react';
import type {
  WorkflowNode,
  WorkflowEdge,
  AnyNodeData,
  SimulateStep,
  ValidationError,
  PublishedVersion,
  AuditLogEntry,
} from '../types/workflow';

const MAX_HISTORY = 50;

interface HistoryEntry {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

interface WorkflowState {
  // ── Core state ──────────────────────────────────────────────────────
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  workflowName: string;

  // ── Selection ───────────────────────────────────────────────────────
  selectedNodeId: string | null;

  // ── Simulation ──────────────────────────────────────────────────────
  isSimulating: boolean;
  simulationLog: SimulateStep[];
  activeSimNodeId: string | null;
  simulationOpen: boolean;

  // ── Validation ──────────────────────────────────────────────────────
  validationErrors: ValidationError[];

  // ── Undo / Redo ─────────────────────────────────────────────────────
  history: HistoryEntry[];
  historyIndex: number;

  // ── Enterprise Version Management ─────────────────────────────────────
  versions: PublishedVersion[];
  activeProductionVersion: string | null;
  auditLogs: AuditLogEntry[];

  // ── Theme ───────────────────────────────────────────────────────────
  isDark: boolean;

  // ── AI panel ────────────────────────────────────────────────────────
  aiPanelOpen: boolean;
}

interface WorkflowActions {
  // ── Canvas actions ──────────────────────────────────────────────────
  onNodesChange: (changes: NodeChange<WorkflowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (nodeId: string, data: Partial<AnyNodeData>) => void;
  removeNode: (nodeId: string) => void;
  removeEdge: (edgeId: string) => void;

  // ── Selection ───────────────────────────────────────────────────────
  setSelectedNodeId: (id: string | null) => void;

  // ── Workflow meta ───────────────────────────────────────────────────
  setWorkflowName: (name: string) => void;
  importWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[], name?: string) => void;
  clearCanvas: () => void;

  // ── Undo / Redo ─────────────────────────────────────────────────────
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;

  // ── Simulation ──────────────────────────────────────────────────────
  setIsSimulating: (v: boolean) => void;
  setSimulationLog: (log: SimulateStep[]) => void;
  setActiveSimNodeId: (id: string | null) => void;
  setSimulationOpen: (v: boolean) => void;
  clearSimulation: () => void;

  // ── Validation ──────────────────────────────────────────────────────
  setValidationErrors: (errors: ValidationError[]) => void;
  clearValidationErrors: () => void;

  // ── Enterprise Version Management ─────────────────────────────────────
  publishVersion: (message: string, author: string) => void;
  restoreVersion: (id: string) => void;
  logAuditAction: (action: AuditLogEntry['action'], details: string, author?: string) => void;

  // ── Theme ───────────────────────────────────────────────────────────
  toggleDark: () => void;

  // ── AI panel ────────────────────────────────────────────────────────
  setAiPanelOpen: (v: boolean) => void;
}

type WorkflowStore = WorkflowState & WorkflowActions;

const INITIAL_NODES: WorkflowNode[] = [];
const INITIAL_EDGES: WorkflowEdge[] = [];

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  // ── Initial state ──────────────────────────────────────────────────
  nodes: INITIAL_NODES,
  edges: INITIAL_EDGES,
  workflowName: 'Untitled Workflow',
  selectedNodeId: null,
  isSimulating: false,
  simulationLog: [],
  activeSimNodeId: null,
  simulationOpen: false,
  validationErrors: [],
  history: [],
  historyIndex: -1,
  versions: [],
  activeProductionVersion: null,
  auditLogs: [],
  isDark: true,
  aiPanelOpen: false,

  // ── Canvas actions ─────────────────────────────────────────────────
  onNodesChange: (changes) => {
    set((s) => ({
      nodes: applyNodeChanges(changes, s.nodes) as WorkflowNode[],
    }));
  },

  onEdgesChange: (changes) => {
    set((s) => ({
      edges: applyEdgeChanges(changes, s.edges),
    }));
  },

  onConnect: (connection) => {
    const { nodes, edges, pushHistory } = get();

    // Prevent connecting: End node as source, Start node as target
    const sourceNode = nodes.find((n) => n.id === connection.source);
    const targetNode = nodes.find((n) => n.id === connection.target);
    if (sourceNode?.type === 'end') return;
    if (targetNode?.type === 'start') return;

    // Prevent duplicate edges
    const isDuplicate = edges.some(
      (e) => e.source === connection.source && e.target === connection.target
    );
    if (isDuplicate) return;

    pushHistory();
    const newEdge: WorkflowEdge = {
      id: `edge-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      source: connection.source,
      target: connection.target,
      sourceHandle: connection.sourceHandle ?? undefined,
      targetHandle: connection.targetHandle ?? undefined,
      type: 'smoothstep',
      animated: true,
      style: { strokeWidth: 2 },
    };
    set((s) => ({ edges: [...s.edges, newEdge] }));
  },

  addNode: (node) => {
    get().pushHistory();
    get().logAuditAction('CREATE', `Added new ${node.data.type} node: ${node.data.label}`);
    set((s) => ({ nodes: [...s.nodes, node] }));
  },

  updateNodeData: (nodeId, data) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } as AnyNodeData } : n
      ),
    }));
  },

  removeNode: (nodeId) => {
    const node = get().nodes.find(n => n.id === nodeId);
    get().pushHistory();
    if (node) get().logAuditAction('DELETE', `Deleted node: ${node.data.label}`);
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== nodeId),
      edges: s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: s.selectedNodeId === nodeId ? null : s.selectedNodeId,
    }));
  },

  removeEdge: (edgeId) => {
    get().pushHistory();
    set((s) => ({ edges: s.edges.filter((e) => e.id !== edgeId) }));
  },

  // ── Selection ──────────────────────────────────────────────────────
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  // ── Workflow meta ──────────────────────────────────────────────────
  setWorkflowName: (name) => set({ workflowName: name }),

  importWorkflow: (nodes, edges, name) => {
    get().pushHistory();
    set({
      nodes,
      edges,
      selectedNodeId: null,
      validationErrors: [],
      ...(name ? { workflowName: name } : {}),
    });
  },

  clearCanvas: () => {
    get().pushHistory();
    set({ nodes: [], edges: [], selectedNodeId: null, validationErrors: [] });
  },

  // ── Undo / Redo ────────────────────────────────────────────────────
  pushHistory: () => {
    const { nodes, edges, history, historyIndex } = get();
    const entry: HistoryEntry = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(entry);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const prev = history[historyIndex - 1];
    set({
      nodes: JSON.parse(JSON.stringify(prev.nodes)),
      edges: JSON.parse(JSON.stringify(prev.edges)),
      historyIndex: historyIndex - 1,
      selectedNodeId: null,
    });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const next = history[historyIndex + 1];
    set({
      nodes: JSON.parse(JSON.stringify(next.nodes)),
      edges: JSON.parse(JSON.stringify(next.edges)),
      historyIndex: historyIndex + 1,
      selectedNodeId: null,
    });
  },

  // ── Simulation ─────────────────────────────────────────────────────
  setIsSimulating: (v) => set({ isSimulating: v }),
  setSimulationLog: (log) => set({ simulationLog: log }),
  setActiveSimNodeId: (id) => set({ activeSimNodeId: id }),
  setSimulationOpen: (v) => set({ simulationOpen: v }),
  clearSimulation: () =>
    set({ simulationLog: [], activeSimNodeId: null, isSimulating: false }),

  // ── Validation ─────────────────────────────────────────────────────
  setValidationErrors: (errors) => {
    // Also annotate nodes with their errors
    set((s) => ({
      validationErrors: errors,
      nodes: s.nodes.map((n) => {
        const err = errors.find((e) => e.nodeId === n.id);
        return {
          ...n,
          data: {
            ...n.data,
            validationError: err?.message,
          } as AnyNodeData,
        };
      }),
    }));
  },

  clearValidationErrors: () => {
    set((s) => ({
      validationErrors: [],
      nodes: s.nodes.map((n) => ({
        ...n,
        data: { ...n.data, validationError: undefined } as AnyNodeData,
      })),
    }));
  },

  // ── Enterprise Version Management ───────────────────────────────────
  logAuditAction: (action, details, author = 'Current Admin') => {
    set((s) => ({
      auditLogs: [
        { id: `audit-${Date.now()}`, timestamp: new Date().toISOString(), author, action, details },
        ...s.auditLogs
      ]
    }));
  },

  publishVersion: (message, author) => {
    const { nodes, edges, versions, logAuditAction } = get();
    const vNum = versions.length + 1;
    const newV: PublishedVersion = {
      id: `v${vNum}.0`,
      versionNumber: vNum,
      timestamp: new Date().toISOString(),
      author,
      commitMessage: message,
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    };
    logAuditAction('PUBLISH', `Published version ${newV.id}: ${message}`, author);
    set({ versions: [newV, ...versions], activeProductionVersion: newV.id });
  },

  restoreVersion: (id) => {
    const v = get().versions.find(x => x.id === id);
    if (!v) return;
    get().pushHistory();
    get().logAuditAction('RESTORE', `Restored workflow canvas to ${v.id}`);
    set({
      nodes: JSON.parse(JSON.stringify(v.nodes)),
      edges: JSON.parse(JSON.stringify(v.edges)),
      selectedNodeId: null,
      validationErrors: [],
    });
  },

  // ── Theme ──────────────────────────────────────────────────────────
  toggleDark: () => set((s) => ({ isDark: !s.isDark })),

  // ── AI panel ───────────────────────────────────────────────────────
  setAiPanelOpen: (v) => set({ aiPanelOpen: v }),
}));
