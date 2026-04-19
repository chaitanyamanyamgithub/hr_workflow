import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { ClipboardList, User, Calendar } from 'lucide-react';
import { BaseNode } from './BaseNode';
import type { TaskNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

const PRIORITY_STYLE: Record<string, { bg: string; color: string; border: string; dot: string }> = {
  high:   { bg: 'rgba(153,27,27,0.3)',  color: '#fca5a5', border: 'rgba(239,68,68,0.3)',  dot: '#ef4444' },
  medium: { bg: 'rgba(120,53,15,0.3)',  color: '#fcd34d', border: 'rgba(245,158,11,0.3)', dot: '#f59e0b' },
  low:    { bg: 'rgba(30,41,59,0.6)',   color: '#94a3b8', border: 'rgba(100,116,139,0.3)',dot: '#64748b' },
};

export const TaskNode: React.FC<NodeProps> = ({ id, selected, data }) => {
  const d = data as TaskNodeData;
  const activeSimNodeId = useWorkflowStore((s) => s.activeSimNodeId);
  const pr = d.priority ? PRIORITY_STYLE[d.priority] : null;

  return (
    <BaseNode
      id={id} selected={selected}
      accentColor="#3b82f6"
      bgColor="rgba(15,30,70,0.75)"
      borderColor="rgba(59,130,246,0.22)"
      validationError={d.validationError}
      isSimulating={activeSimNodeId === id}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)' }}>
          <ClipboardList size={13} style={{ color: '#3b82f6' }} />
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#3b82f6' }}>Task</div>
          <div className="text-[11px] font-semibold text-slate-100 truncate mt-0.5">{d.label || 'Task'}</div>
        </div>
      </div>
      {d.description && (
        <p className="text-[10px] text-slate-300 mt-1.5 leading-snug line-clamp-2">{d.description}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {d.assignee && (
          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', color: '#93c5fd' }}>
            <User size={8} /> {d.assignee}
          </span>
        )}
        {d.dueDate && (
          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(30,41,59,0.6)', border: '1px solid rgba(71,85,105,0.3)', color: '#94a3b8' }}>
            <Calendar size={8} /> {d.dueDate}
          </span>
        )}
        {pr && d.priority && (
          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ background: pr.bg, border: `1px solid ${pr.border}`, color: pr.color }}>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: pr.dot }} />
            {d.priority}
          </span>
        )}
      </div>
    </BaseNode>
  );
};
