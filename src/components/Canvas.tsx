import React, { useCallback, useRef, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  MarkerType,
  type OnSelectionChangeParams,
  type Connection,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorkflowStore } from '../store/workflowStore';
import { StartNode } from './nodes/StartNode';
import { TaskNode } from './nodes/TaskNode';
import { ApprovalNode } from './nodes/ApprovalNode';
import { AutomatedStepNode } from './nodes/AutomatedStepNode';
import { EndNode } from './nodes/EndNode';
import type { WorkflowNode, NodeType, WorkflowEdge } from '../types/workflow';
import { MousePointer2, Workflow, AlertCircle } from 'lucide-react';

const NODE_TYPES = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedStepNode,
  end: EndNode,
};

const DEFAULT_DATA: Record<string, Record<string, unknown>> = {
  start:     { label: 'Start',          type: 'start'     },
  task:      { label: 'New Task',        type: 'task',      description: '' },
  approval:  { label: 'Approval',        type: 'approval'  },
  automated: { label: 'Automated Step',  type: 'automated' },
  end:       { label: 'End',             type: 'end'       },
};

// Connection rules: [sourceType → targetType] = allowed
const INVALID_CONNECTIONS: Record<string, string[]> = {
  end:  ['start', 'task', 'approval', 'automated', 'end'], // End can't have outgoing
  start: [],
};

const INVALID_TARGETS: Record<string, string[]> = {
  start: ['start', 'end'], // Nothing can connect TO start (it's the entry) // actually let's allow target=end for anything except end itself
};

interface ConnectionToast { message: string; x: number; y: number; }

export const Canvas: React.FC = () => {
  const {
    nodes, edges,
    onNodesChange, onEdgesChange, onConnect,
    addNode, setSelectedNodeId, removeNode,
    undo, redo, isDark,
  } = useWorkflowStore();

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [connectionError, setConnectionError] = useState<ConnectionToast | null>(null);

  // ── Keyboard shortcuts ─────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) || (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
        e.preventDefault(); redo();
      }
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); useWorkflowStore.getState().saveSnapshot();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  // ── Toast cleanup ─────────────────────────────────────────────────
  useEffect(() => {
    if (!connectionError) return;
    const t = setTimeout(() => setConnectionError(null), 2200);
    return () => clearTimeout(t);
  }, [connectionError]);

  // ── Drop handler ──────────────────────────────────────────────────
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow-type');
      if (!type) return;
      const bounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!bounds) return;
      const nodeType = type as NodeType;
      const newNode: WorkflowNode = {
        id: `${type}-${Date.now()}`,
        type: nodeType,
        position: { x: e.clientX - bounds.left - 110, y: e.clientY - bounds.top - 40 },
        data: { ...(DEFAULT_DATA[nodeType] || DEFAULT_DATA.task) } as WorkflowNode['data'],
      };
      addNode(newNode);
      setSelectedNodeId(newNode.id);
    },
    [addNode, setSelectedNodeId]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  }, []);

  // Connection validation with visual feedback
  const isValidConnection = useCallback(
    (connection: Connection | WorkflowEdge): boolean => {
      if (!connection.source || !connection.target) return false;
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);
      if (!sourceNode || !targetNode) return false;
      const srcType = sourceNode.type as NodeType;
      const tgtType = targetNode.type as NodeType;
      if (srcType === 'end') return false;
      if (tgtType === 'start') return false;
      if (connection.source === connection.target) return false;
      const exists = edges.some((e) => e.source === connection.source && e.target === connection.target);
      if (exists) return false;
      return true;
    },
    [nodes, edges]
  );

  // Show toast when invalid connection attempted
  const onConnectStart = useCallback(() => {
    setConnectionError(null);
  }, []);

  const onConnectEnd = useCallback(
    (e: MouseEvent | TouchEvent) => {
      // If dropped on empty space or invalid target — ReactFlow won't call onConnect
      // We detect this by checking if the connection completed (onConnect fires) vs doesn't
    },
    []
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (!isValidConnection(connection)) {
        const sourceNode = nodes.find((n) => n.id === connection.source);
        const srcType = sourceNode?.type as NodeType;
        let reason = 'Invalid connection';
        if (srcType === 'end') reason = 'End nodes cannot have outgoing connections';
        else if (nodes.find((n) => n.id === connection.target)?.type === 'start') reason = 'Cannot connect to Start node';
        else if (edges.some((e) => e.source === connection.source && e.target === connection.target)) reason = 'Connection already exists';

        setConnectionError({ message: reason, x: 0, y: 0 });
        return;
      }
      onConnect(connection);
    },
    [isValidConnection, onConnect, nodes, edges]
  );

  // ── Selection / click ──────────────────────────────────────────────
  const onSelectionChange = useCallback(
    ({ nodes: sel }: OnSelectionChangeParams) => {
      if (sel.length === 1) setSelectedNodeId(sel[0].id);
      else if (sel.length === 0) setSelectedNodeId(null);
    },
    [setSelectedNodeId]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const onPaneClick = useCallback(() => setSelectedNodeId(null), [setSelectedNodeId]);

  const isEmpty = nodes.length === 0;

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full relative" onDrop={onDrop} onDragOver={onDragOver}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onConnectStart={onConnectStart}
        isValidConnection={isValidConnection}
        onSelectionChange={onSelectionChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={NODE_TYPES}
        deleteKeyCode={['Delete', 'Backspace']}
        onNodesDelete={(deleted) => deleted.forEach((n) => removeNode(n.id))}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2.5}
        proOptions={{ hideAttribution: true }}
        className="h-full"
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { strokeWidth: 2, stroke: '#3b82f6' },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 16,
            height: 16,
            color: '#3b82f6',
          },
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.2}
          color={isDark ? '#1e293b' : '#cbd5e1'}
          style={{ background: isDark ? '#0c1220' : '#f8fafc' }}
        />
        <Controls className="!rounded-xl overflow-hidden" showInteractive={false} />
        <MiniMap
          nodeColor={(n) => {
            const colors: Record<string, string> = {
              start: '#10b981', task: '#3b82f6', approval: '#f97316',
              automated: '#8b5cf6', end: '#64748b',
            };
            return colors[n.type || ''] || '#64748b';
          }}
          maskColor="rgba(2,6,23,0.75)"
          style={{ background: '#0a1120', border: '1px solid rgba(30,41,59,0.8)', borderRadius: 12 }}
        />
      </ReactFlow>

      {/* ── Connection error toast ──────────────────────────────────── */}
      {connectionError && (
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2
                     text-xs font-medium px-3.5 py-2.5 rounded-xl shadow-xl z-30
                     pointer-events-none animate-bounce"
          style={{
            background: 'rgba(80,10,10,0.95)',
            border: '1px solid rgba(239,68,68,0.5)',
            color: '#fca5a5',
            backdropFilter: 'blur(8px)',
          }}
        >
          <AlertCircle size={14} style={{ color: '#f87171', flexShrink: 0 }} />
          {connectionError.message}
        </div>
      )}

      {/* ── Empty state ──────────────────────────────────────────────── */}
      {isEmpty && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
          <div className="flex flex-col items-center gap-5 opacity-35">
            <div className="relative">
              <Workflow size={72} className="text-slate-600" />
              <MousePointer2 size={28} className="text-slate-500 absolute -bottom-2 -right-5 rotate-12" />
            </div>
            <div className="text-center">
              <p className="text-slate-300 font-bold text-xl">Start building your workflow</p>
              <p className="text-slate-500 text-sm mt-1.5">Drag a node from the left panel onto the canvas</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="flex items-center gap-1.5"><kbd>Ctrl+Z</kbd> Undo</span>
              <span className="flex items-center gap-1.5"><kbd>Delete</kbd> Remove node</span>
              <span className="flex items-center gap-1.5"><kbd>Ctrl+S</kbd> Snapshot</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
