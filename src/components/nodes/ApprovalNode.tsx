import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { CheckSquare, Shield, Clock } from 'lucide-react';
import { BaseNode } from './BaseNode';
import type { ApprovalNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

const ROLE_STYLE: Record<string, { bg: string; color: string; border: string }> = {
  Manager:  { bg: 'rgba(124,45,18,0.35)',  color: '#fdba74', border: 'rgba(249,115,22,0.3)' },
  HRBP:     { bg: 'rgba(76,29,149,0.35)',  color: '#c4b5fd', border: 'rgba(139,92,246,0.3)' },
  Director: { bg: 'rgba(120,53,15,0.35)',  color: '#fcd34d', border: 'rgba(245,158,11,0.3)' },
  CEO:      { bg: 'rgba(127,29,29,0.35)',  color: '#fca5a5', border: 'rgba(239,68,68,0.3)'  },
};

export const ApprovalNode: React.FC<NodeProps> = ({ id, selected, data }) => {
  const d = data as ApprovalNodeData;
  const activeSimNodeId = useWorkflowStore((s) => s.activeSimNodeId);
  const roleStyle = d.approverRole ? ROLE_STYLE[d.approverRole] : null;

  return (
    <BaseNode
      id={id} selected={selected}
      accentColor="#f97316"
      bgColor="rgba(60,20,5,0.75)"
      borderColor="rgba(249,115,22,0.22)"
      validationError={d.validationError}
      isSimulating={activeSimNodeId === id}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)' }}>
          <CheckSquare size={13} style={{ color: '#f97316' }} />
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#f97316' }}>Approval</div>
          <div className="text-[11px] font-semibold text-slate-100 truncate mt-0.5">{d.label || 'Approval'}</div>
        </div>
      </div>
      {d.description && (
        <p className="text-[10px] text-slate-300 mt-1.5 leading-snug line-clamp-2">{d.description}</p>
      )}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {roleStyle && d.approverRole && (
          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ background: roleStyle.bg, border: `1px solid ${roleStyle.border}`, color: roleStyle.color }}>
            <Shield size={8} /> {d.approverRole}
          </span>
        )}
        {d.escalationDays && (
          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(30,41,59,0.6)', border: '1px solid rgba(71,85,105,0.3)', color: '#94a3b8' }}>
            <Clock size={8} /> {d.escalationDays}d
          </span>
        )}
      </div>
    </BaseNode>
  );
};
