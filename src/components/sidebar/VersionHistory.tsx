import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { Clock, RotateCcw, Trash2, Save } from 'lucide-react';

export const VersionHistory: React.FC = () => {
  const { snapshots, saveSnapshot, restoreSnapshot, deleteSnapshot } = useWorkflowStore();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-slate-800/80">
        <button
          onClick={() => saveSnapshot()}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500
                     text-white text-xs font-medium py-2 rounded-lg transition-colors"
        >
          <Save size={13} /> Save Snapshot
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold mb-2">
          {snapshots.length} snapshot{snapshots.length !== 1 ? 's' : ''}
        </p>
        {snapshots.length === 0 && (
          <div className="text-center py-8">
            <Clock size={24} className="text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-600">No snapshots yet</p>
            <p className="text-[10px] text-slate-700 mt-1">Save a snapshot to create restore points</p>
          </div>
        )}
        {snapshots.map((snap) => (
          <div key={snap.id} className="bg-slate-900 border border-slate-700/60 rounded-xl p-3">
            <div className="flex items-start justify-between mb-1">
              <div className="text-[11px] font-medium text-slate-300 line-clamp-2 flex-1 mr-2">
                {snap.name}
              </div>
              <button
                onClick={() => deleteSnapshot(snap.id)}
                className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0"
              >
                <Trash2 size={12} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-[10px] text-slate-600">
                <div className="flex items-center gap-1">
                  <Clock size={9} />
                  {new Date(snap.timestamp).toLocaleTimeString()}
                </div>
                <div className="mt-0.5">{snap.nodeCount} nodes · {snap.edgeCount} edges</div>
              </div>
              <button
                onClick={() => restoreSnapshot(snap.id)}
                className="flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700
                           border border-slate-600 text-slate-300 px-2 py-1 rounded-lg transition-colors"
              >
                <RotateCcw size={10} /> Restore
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
