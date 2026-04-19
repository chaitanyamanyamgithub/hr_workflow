import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { Clock, RotateCcw, Trash2, Save } from 'lucide-react';

export const VersionHistory: React.FC = () => {
  const { versions, restoreVersion, activeProductionVersion } = useWorkflowStore();

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-slate-800/80 bg-slate-900/30">
        <p className="text-xs text-slate-400">
          Published versions are officially saved milestones. Draft new changes safely, then use the 
          <strong className="text-white"> Publish</strong> button in the toolbar to create a new version.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold mb-2">
          {versions.length} Published Version{versions.length !== 1 ? 's' : ''}
        </p>
        
        {versions.length === 0 && (
          <div className="text-center py-8">
            <Clock size={24} className="text-slate-700 mx-auto mb-2" />
            <p className="text-xs text-slate-600">No versions published</p>
          </div>
        )}

        {versions.map((ver) => (
          <div key={ver.id} 
               className={`bg-slate-900 border rounded-xl p-3 
                 ${activeProductionVersion === ver.id ? 'border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 'border-slate-700/60'}`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="bg-blue-500/20 text-blue-400 text-[10px] font-bold px-1.5 py-0.5 rounded">
                  {ver.id}
                </span>
                {activeProductionVersion === ver.id && (
                  <span className="text-[9px] text-emerald-400 font-bold border border-emerald-500/30 px-1 rounded-sm bg-emerald-500/10">
                    LIVE
                  </span>
                )}
              </div>
              <div className="text-[9px] text-slate-500 flex flex-col items-end">
                <div className="flex items-center gap-1">
                  <Clock size={9} />
                  {new Date(ver.timestamp).toLocaleDateString()}
                </div>
                <span>{new Date(ver.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            
            <p className="text-[11px] font-medium text-slate-300 mb-2 leading-relaxed">
              "{ver.commitMessage}"
            </p>

            <div className="flex items-center justify-between border-t border-slate-800 pt-2 mt-2">
              <div className="text-[10px] text-slate-500">
                by <span className="font-semibold text-slate-400">{ver.author}</span>
              </div>
              <button
                onClick={() => restoreVersion(ver.id)}
                className="flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700 hover:text-white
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
