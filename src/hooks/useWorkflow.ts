import { useCallback, useRef } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import type { WorkflowNode, NodeType } from '../types/workflow';

const DEFAULT_DATA: Record<string, Record<string, unknown>> = {
  start:     { label: 'Start',          type: 'start'     },
  task:      { label: 'New Task',        type: 'task',      description: '' },
  approval:  { label: 'Approval',        type: 'approval'  },
  automated: { label: 'Automated Step',  type: 'automated' },
  end:       { label: 'End',             type: 'end'       },
};

/**
 * useWorkflow — canvas-level event handlers for drag-drop, connect, delete.
 * Extracted from Canvas.tsx so Canvas stays clean — pure presentation.
 */
export function useWorkflow(wrapperRef: React.RefObject<HTMLDivElement | null>) {
  const {
    addNode, setSelectedNodeId, removeNode,
    onNodesChange, onEdgesChange, onConnect,
    undo, redo, saveSnapshot,
  } = useWorkflowStore();

  const connectionSourceType = useRef<string | null>(null);

  // ── Drag & Drop ─────────────────────────────────────────────────────────────
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow-type') as NodeType;
      if (!type) return;

      const bounds = wrapperRef.current?.getBoundingClientRect();
      if (!bounds) return;

      const position = {
        x: e.clientX - bounds.left - 110,
        y: e.clientY - bounds.top - 40,
      };

      const newNode: WorkflowNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        data: { ...(DEFAULT_DATA[type] || DEFAULT_DATA.task) } as any,
      };

      addNode(newNode);
      setSelectedNodeId(newNode.id);
    },
    [wrapperRef, addNode, setSelectedNodeId]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // ── Keyboard shortcuts ───────────────────────────────────────────────────────
  const setupKeyboardShortcuts = useCallback(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault(); undo();
      }
      if (
        (e.key === 'y' && (e.ctrlKey || e.metaKey)) ||
        (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)
      ) {
        e.preventDefault(); redo();
      }
      if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); saveSnapshot();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, saveSnapshot]);

  return {
    onDrop,
    onDragOver,
    onNodesChange,
    onEdgesChange,
    onConnect,
    removeNode,
    setSelectedNodeId,
    setupKeyboardShortcuts,
    connectionSourceType,
  };
}
