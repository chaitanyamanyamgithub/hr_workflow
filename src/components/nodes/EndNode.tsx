import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { Flag, FileText } from 'lucide-react';
import { BaseNode } from './BaseNode';
import type { EndNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const EndNode: React.FC<NodeProps> = ({ id, selected, data }) => {
  const d = data as EndNodeData;
  const activeSimNodeId = useWorkflowStore((s) => s.activeSimNodeId);

  return (
    <BaseNode
      id={id} selected={selected}
      accentColor="#64748b"
      bgColor="rgba(15,23,42,0.85)"
      borderColor="rgba(100,116,139,0.22)"
      showOutputHandle={false}
      validationError={d.validationError}
      isSimulating={activeSimNodeId === id}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(100,116,139,0.15)', border: '1px solid rgba(100,116,139,0.3)' }}>
          <Flag size={12} style={{ color: '#64748b', fill: '#334155' }} />
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#64748b' }}>End</div>
          <div className="text-[11px] font-semibold text-slate-100 truncate mt-0.5">{d.label || 'End'}</div>
        </div>
      </div>
      {d.endMessage && (
        <p className="text-[10px] mt-1.5 leading-snug line-clamp-2 italic" style={{ color: '#cbd5e1' }}>
          "{d.endMessage}"
        </p>
      )}
      {d.generateSummary && (
        <div className="mt-2">
          <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full"
            style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(71,85,105,0.4)', color: '#94a3b8' }}>
            <FileText size={8} /> Summary report
          </span>
        </div>
      )}
    </BaseNode>
  );
};
