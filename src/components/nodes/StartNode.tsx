import React from 'react';
import type { NodeProps } from '@xyflow/react';
import { Play } from 'lucide-react';
import { BaseNode } from './BaseNode';
import type { StartNodeData } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';

export const StartNode: React.FC<NodeProps> = ({ id, selected, data }) => {
  const d = data as StartNodeData;
  const activeSimNodeId = useWorkflowStore((s) => s.activeSimNodeId);

  return (
    <BaseNode
      id={id} selected={selected}
      accentColor="#10b981"
      bgColor="rgba(6,52,35,0.75)"
      borderColor="rgba(16,185,129,0.22)"
      showInputHandle={false}
      validationError={d.validationError}
      isSimulating={activeSimNodeId === id}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <Play size={12} style={{ color: '#10b981', fill: '#10b981', marginLeft: 1 }} />
        </div>
        <div className="min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#10b981' }}>Start</div>
          <div className="text-[11px] font-semibold text-slate-100 truncate mt-0.5">{d.label || 'Start'}</div>
        </div>
      </div>
      {d.description && (
        <p className="text-[10px] text-slate-300 mt-1.5 leading-snug line-clamp-2">{d.description}</p>
      )}
      {d.metadata && d.metadata.length > 0 && (
        <div className="mt-2 pt-2 space-y-0.5" style={{ borderTop: '1px solid rgba(16,185,129,0.15)' }}>
          {d.metadata.slice(0, 2).map((kv) => (
            <div key={kv.id} className="text-[10px] truncate" style={{ color: '#94a3b8' }}>
              <span style={{ color: '#10b981' }}>{kv.key}:</span> {kv.value}
            </div>
          ))}
          {d.metadata.length > 2 && <div className="text-[9px] text-slate-600">+{d.metadata.length - 2} more</div>}
        </div>
      )}
    </BaseNode>
  );
};
