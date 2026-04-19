import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { Activity, Clock, ShieldAlert, PlusCircle, Trash2, Edit3, Send, Undo } from 'lucide-react';

const getActionIcon = (action: string) => {
  switch (action) {
    case 'CREATE': return <PlusCircle size={14} className="text-emerald-500" />;
    case 'UPDATE': return <Edit3 size={14} className="text-blue-500" />;
    case 'DELETE': return <Trash2 size={14} className="text-rose-500" />;
    case 'PUBLISH': return <Send size={14} className="text-purple-500" />;
    case 'RESTORE': return <Undo size={14} className="text-amber-500" />;
    default: return <Activity size={14} className="text-slate-400" />;
  }
};

export const AuditLogPanel: React.FC = () => {
  const auditLogs = useWorkflowStore((s) => s.auditLogs);

  return (
    <div className="flex flex-col h-full bg-slate-950/50">
      <div className="p-4 border-b border-slate-800/80 bg-slate-900/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert size={16} className="text-slate-400" />
          <h3 className="text-xs font-bold text-slate-200 tracking-wide uppercase">Audit Log</h3>
        </div>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-medium">
          {auditLogs.length} events
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {auditLogs.length === 0 ? (
          <div className="text-center text-xs text-slate-500 mt-10">
            No audit logs available yet.
          </div>
        ) : (
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-3 top-2 bottom-2 w-px bg-slate-800/80" />
            
            <div className="space-y-4 relative">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex gap-3 relative">
                  <div className="w-6 h-6 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center z-10 shrink-0">
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-1 min-w-0 bg-slate-900/40 border border-slate-800/60 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-semibold text-slate-300">{log.author}</span>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <Clock size={10} />
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-snug">
                      <span className="font-medium text-slate-300">{log.action}: </span>
                      {log.details}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
