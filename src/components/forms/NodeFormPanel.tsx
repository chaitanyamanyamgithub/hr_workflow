import React from 'react';
import { X, Play, CheckSquare, ClipboardList, Zap, Flag } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { StartNodeForm } from './StartNodeForm';
import { TaskNodeForm } from './TaskNodeForm';
import { ApprovalNodeForm } from './ApprovalNodeForm';
import { AutomatedStepForm } from './AutomatedStepForm';
import { EndNodeForm } from './EndNodeForm';
import type {
  StartNodeData, TaskNodeData, ApprovalNodeData,
  AutomatedNodeData, EndNodeData, NodeType,
} from '../../types/workflow';

const NODE_META: Record<NodeType, { label: string; icon: React.ReactNode; colorClass: string; bgClass: string }> = {
  start: { label: 'Start Node', icon: <Play size={14} className="fill-emerald-400 text-emerald-400 ml-0.5" />, colorClass: 'text-emerald-400', bgClass: 'bg-emerald-500/10 border-emerald-500/30' },
  task: { label: 'Task Node', icon: <ClipboardList size={14} className="text-blue-400" />, colorClass: 'text-blue-400', bgClass: 'bg-blue-500/10 border-blue-500/30' },
  approval: { label: 'Approval Node', icon: <CheckSquare size={14} className="text-orange-400" />, colorClass: 'text-orange-400', bgClass: 'bg-orange-500/10 border-orange-500/30' },
  automated: { label: 'Automated Step', icon: <Zap size={14} className="text-violet-400 fill-violet-400" />, colorClass: 'text-violet-400', bgClass: 'bg-violet-500/10 border-violet-500/30' },
  end: { label: 'End Node', icon: <Flag size={14} className="text-slate-400" />, colorClass: 'text-slate-400', bgClass: 'bg-slate-500/10 border-slate-500/30' },
};

export const NodeFormPanel: React.FC = () => {
  const { nodes, selectedNodeId, setSelectedNodeId } = useWorkflowStore();

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const isOpen = !!selectedNode;

  return (
    <div
      className={`
        w-80 flex-shrink-0 h-full bg-slate-950 border-l border-slate-800/80 flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        absolute right-0 top-0 z-20
      `}
    >
      {selectedNode && (() => {
        const type = selectedNode.type as NodeType;
        const meta = NODE_META[type];

        return (
          <>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg border flex items-center justify-center ${meta.bgClass}`}>
                  {meta.icon}
                </div>
                <div>
                  <div className={`text-xs font-semibold ${meta.colorClass}`}>{meta.label}</div>
                  <div className="text-[10px] text-slate-600 font-mono truncate max-w-[180px]">{selectedNode.id}</div>
                </div>
              </div>
              <button
                onClick={() => setSelectedNodeId(null)}
                className="text-slate-500 hover:text-slate-300 hover:bg-slate-800 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {/* Form body with scroll */}
            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
              {type === 'start' && <StartNodeForm nodeId={selectedNode.id} data={selectedNode.data as StartNodeData} />}
              {type === 'task' && <TaskNodeForm nodeId={selectedNode.id} data={selectedNode.data as TaskNodeData} />}
              {type === 'approval' && <ApprovalNodeForm nodeId={selectedNode.id} data={selectedNode.data as ApprovalNodeData} />}
              {type === 'automated' && <AutomatedStepForm nodeId={selectedNode.id} data={selectedNode.data as AutomatedNodeData} />}
              {type === 'end' && <EndNodeForm nodeId={selectedNode.id} data={selectedNode.data as EndNodeData} />}
            </div>
          </>
        );
      })()}
    </div>
  );
};
