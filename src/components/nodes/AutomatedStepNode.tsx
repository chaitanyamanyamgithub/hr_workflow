import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { Zap } from 'lucide-react';
import { BaseNode } from './BaseNode';
import type { AutomatedNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const AutomatedStepNode: React.FC<NodeProps> = ({ id, selected, data }) => {
  const d = data as AutomatedNodeData;
  const activeSimNodeId = useWorkflowStore((s) => s.activeSimNodeId);

  return (
    <BaseNode
      id={id} selected={selected}
      accentColor="#8b5cf6"
      bgColor="rgba(30,10,70,0.78)"
      borderColor="rgba(139,92,246,0.22)"
      validationError={d.validationError}
      isSimulating={activeSimNodeId === id}
    >
      <div className="flex items-center gap-2.5">
        <div className="relative w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(139,92,246,0.18)', border: '1px solid rgba(139,92,246,0.35)' }}>
          <Zap size={13} style={{ color: '#8b5cf6', fill: '#8b5cf6' }} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full animate-pulse"
            style={{ background: '#8b5cf6', boxShadow: '0 0 6px #8b5cf6' }} />
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#8b5cf6' }}>Automated</div>
          <div className="text-[11px] font-semibold text-slate-100 truncate mt-0.5">{d.label || 'Automated Step'}</div>
        </div>
      </div>
      {d.description && (
        <p className="text-[10px] text-slate-300 mt-1.5 leading-snug line-clamp-2">{d.description}</p>
      )}
      {d.actionLabel && (
        <div className="mt-2">
          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.35)', color: '#c4b5fd' }}>
            <Zap size={8} style={{ fill: '#c4b5fd' }} /> {d.actionLabel}
          </span>
        </div>
      )}
      {d.params && Object.keys(d.params).length > 0 && (
        <div className="mt-1.5 space-y-0.5">
          {Object.entries(d.params).slice(0, 3).map(([k, v]) => v ? (
            <div key={k} className="text-[9px] truncate" style={{ color: '#64748b' }}>
              <span style={{ color: '#7c3aed' }}>{k}:</span> {v}
            </div>
          ) : null)}
        </div>
      )}
    </BaseNode>
  );
};
