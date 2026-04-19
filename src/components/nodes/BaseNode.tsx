import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { Trash2, AlertCircle } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

export interface BaseNodeProps {
  id: string;
  selected?: boolean;
  children: React.ReactNode;
  accentColor: string;       // e.g. "#10b981" — top bar + ring accent
  bgColor: string;           // e.g. "rgba(6,78,59,0.35)"
  borderColor: string;       // e.g. "rgba(16,185,129,0.25)"
  showInputHandle?: boolean;
  showOutputHandle?: boolean;
  validationError?: string;
  isSimulating?: boolean;
}

export const BaseNode: React.FC<BaseNodeProps> = ({
  id,
  selected,
  children,
  accentColor,
  bgColor,
  borderColor,
  showInputHandle = true,
  showOutputHandle = true,
  validationError,
  isSimulating,
}) => {
  const removeNode = useWorkflowStore((s) => s.removeNode);

  const ringStyle = isSimulating
    ? { boxShadow: `0 0 0 2px ${accentColor}99, 0 8px 32px rgba(0,0,0,0.5)` }
    : validationError
    ? { boxShadow: '0 0 0 2px rgba(239,68,68,0.8), 0 8px 32px rgba(0,0,0,0.5)' }
    : selected
    ? { boxShadow: '0 0 0 2px rgba(59,130,246,0.8), 0 8px 32px rgba(0,0,0,0.5)' }
    : { boxShadow: '0 4px 20px rgba(0,0,0,0.4), 0 1px 4px rgba(0,0,0,0.3)' };

  return (
    <div
      className={`relative group min-w-[192px] max-w-[228px] rounded-xl
                  transition-all duration-200 cursor-default
                  ${isSimulating ? 'node-pulse' : ''}`}
      style={{ ...ringStyle }}
    >
      {/* Background layer with strict clipping */}
      <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
           style={{
             background: bgColor,
             border: `1px solid ${borderColor}`,
             backdropFilter: 'blur(12px)',
             WebkitBackdropFilter: 'blur(12px)',
           }}>
        {/* Colored top accent bar safely clipped strictly inside the border radius */}
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: `linear-gradient(90deg, ${accentColor}cc, ${accentColor}55)` }}
        />
      </div>

      {/* Delete button (z-index ensures it's clickable above the absolute bg) */}
      <button
        className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center
                   opacity-0 group-hover:opacity-100 transition-all duration-150 z-10
                   shadow-lg hover:scale-110 active:scale-95"
        style={{ background: '#ef4444' }}
        onClick={(e) => { e.stopPropagation(); removeNode(id); }}
        title="Delete node"
      >
        <Trash2 size={10} className="text-white" />
      </button>

      {/* Validation error badge */}
      {validationError && (
        <div className="absolute -top-2 left-2 z-10 group/err">
          <AlertCircle size={16} style={{ color: '#f87171', filter: 'drop-shadow(0 0 4px rgba(239,68,68,0.6))' }} />
          <div className="absolute left-5 -top-0.5 hidden group-hover/err:block z-50
                          bg-red-950 border border-red-700 text-red-200 text-[10px]
                          rounded-lg px-2.5 py-1.5 whitespace-nowrap shadow-xl pointer-events-none
                          max-w-[220px] leading-snug">
            {validationError}
          </div>
        </div>
      )}

      {/* Node content (relative z-10 ensures it renders above the absolute background) */}
      <div className="relative z-10 px-3 py-2.5">{children}</div>

      {/* Handles */}
      {showInputHandle && (
        <Handle type="target" position={Position.Left}
          style={{ left: -5, width: 10, height: 10, background: '#1e293b', border: `2px solid ${accentColor}66` }} />
      )}
      {showOutputHandle && (
        <Handle type="source" position={Position.Right}
          style={{ right: -5, width: 10, height: 10, background: '#1e293b', border: `2px solid ${accentColor}66` }} />
      )}
    </div>
  );
};
