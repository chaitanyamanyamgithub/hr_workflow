import type { Node, Edge } from '@xyflow/react';

// Allow arbitrary extra keys so React Flow's Record<string,unknown> constraint is satisfied
type Indexable = { [key: string]: unknown };

// ─── Node Types ──────────────────────────────────────────────────────────────
export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

// ─── Node Data Shapes ─────────────────────────────────────────────────────────
export interface BaseNodeData extends Indexable {
  label: string;
  description?: string;
  validationError?: string;
  isSimulating?: boolean;
}

export interface StartNodeData extends BaseNodeData {
  type: 'start';
  metadata?: KeyValuePair[];
}

export interface TaskNodeData extends BaseNodeData {
  type: 'task';
  assignee?: string;
  dueDate?: string;
  priority?: 'low' | 'medium' | 'high';
  customFields?: KeyValuePair[];
}

export interface ApprovalNodeData extends BaseNodeData {
  type: 'approval';
  approverRole?: 'Manager' | 'HRBP' | 'Director' | 'CEO';
  autoApproveThreshold?: number;
  escalationDays?: number;
  requireComment?: boolean;
}

export interface AutomatedNodeData extends BaseNodeData {
  type: 'automated';
  actionId?: string;
  actionLabel?: string;
  params?: Record<string, string>;
}

export interface EndNodeData extends BaseNodeData {
  type: 'end';
  endMessage?: string;
  generateSummary?: boolean;
}

export type AnyNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

// ─── React Flow Node/Edge Types ───────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type WorkflowNode = Node<any, NodeType>;
export type WorkflowEdge = Edge;

// ─── Utility Types ────────────────────────────────────────────────────────────
export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
}

// ─── Automation Actions ───────────────────────────────────────────────────────
export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
  description?: string;
  icon?: string;
}

// ─── Simulation ───────────────────────────────────────────────────────────────
export type SimulateStepStatus = 'pending' | 'running' | 'success' | 'failed' | 'skipped';

export interface SimulateStep {
  nodeId: string;
  nodeLabel: string;
  nodeType: NodeType;
  status: SimulateStepStatus;
  message: string;
  timestamp: string;
  duration?: number;
}

export interface SimulateRequest {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface SimulateResponse {
  success: boolean;
  steps: SimulateStep[];
  totalDuration: number;
}

// ─── Validation ───────────────────────────────────────────────────────────────
export interface ValidationError {
  nodeId?: string;
  edgeId?: string;
  type: 'error' | 'warning';
  message: string;
  field?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

// ─── Version History ──────────────────────────────────────────────────────────
export interface WorkflowSnapshot {
  id: string;
  name: string;
  timestamp: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  nodeCount: number;
  edgeCount: number;
}

// ─── Templates ────────────────────────────────────────────────────────────────
export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── AI Suggestion ────────────────────────────────────────────────────────────
export interface AISuggestedNode {
  type: NodeType;
  label: string;
  description: string;
}

export interface AISuggestionResult {
  nodes: AISuggestedNode[];
  rationale: string;
}

// ─── Complexity Metrics ───────────────────────────────────────────────────────
export interface ComplexityMetrics {
  nodeCount: number;
  edgeCount: number;
  approvalCount: number;
  automatedCount: number;
  estimatedDurationDays: number;
  bottlenecks: string[];
  healthScore: number;
}

// ─── Enterprise Version Control & Audit ───────────────────────────────────────
export interface PublishedVersion {
  id: string;
  versionNumber: number;
  timestamp: string;
  author: string;
  commitMessage: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  author: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'PUBLISH' | 'RESTORE' | 'SIMULATE';
  details: string;
}
