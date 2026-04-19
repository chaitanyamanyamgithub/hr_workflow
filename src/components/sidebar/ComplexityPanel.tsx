import React, { useMemo } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { BarChart2, AlertTriangle, CheckCircle, Clock, Zap, CheckSquare } from 'lucide-react';
import type { ComplexityMetrics } from '../../types/workflow';

function computeMetrics(
  nodes: ReturnType<typeof useWorkflowStore.getState>['nodes'],
  edges: ReturnType<typeof useWorkflowStore.getState>['edges']
): ComplexityMetrics {
  const approvalCount = nodes.filter((n) => n.type === 'approval').length;
  const automatedCount = nodes.filter((n) => n.type === 'automated').length;
  const taskCount = nodes.filter((n) => n.type === 'task').length;

  const bottlenecks: string[] = [];
  const nodesWithMultipleIncoming = nodes.filter(
    (n) => edges.filter((e) => e.target === n.id).length > 2
  );
  nodesWithMultipleIncoming.forEach((n) => {
    bottlenecks.push(`"${(n.data as Record<string, string>).label}" has 3+ incoming connections`);
  });
  if (approvalCount > taskCount) bottlenecks.push('Approval-heavy flow — consider parallel paths');

  const estimatedDurationDays = taskCount * 1 + approvalCount * 2 + automatedCount * 0.1;

  // Health score: max 100
  let health = 100;
  if (bottlenecks.length > 0) health -= bottlenecks.length * 10;
  if (nodes.length > 0 && edges.length === 0) health -= 40;
  if (nodes.length === 0) health = 0;
  health = Math.max(0, Math.min(100, health));

  return {
    nodeCount: nodes.length,
    edgeCount: edges.length,
    approvalCount,
    automatedCount,
    estimatedDurationDays: Math.round(estimatedDurationDays * 10) / 10,
    bottlenecks,
    healthScore: health,
  };
}

export const ComplexityPanel: React.FC = () => {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const metrics = useMemo(() => computeMetrics(nodes, edges), [nodes, edges]);

  const healthColor =
    metrics.healthScore >= 80 ? 'text-emerald-400' :
    metrics.healthScore >= 50 ? 'text-amber-400' : 'text-red-400';

  const healthBg =
    metrics.healthScore >= 80 ? 'bg-emerald-500' :
    metrics.healthScore >= 50 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-3">
      <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">
        Workflow Metrics
      </p>

      {/* Health score */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-xl p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-400 font-medium">Health Score</span>
          <span className={`text-lg font-bold ${healthColor}`}>{metrics.healthScore}/100</span>
        </div>
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${healthBg}`}
            style={{ width: `${metrics.healthScore}%` }}
          />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Nodes', value: metrics.nodeCount, icon: <BarChart2 size={12} className="text-blue-400" /> },
          { label: 'Connections', value: metrics.edgeCount, icon: <BarChart2 size={12} className="text-slate-400" /> },
          { label: 'Approvals', value: metrics.approvalCount, icon: <CheckSquare size={12} className="text-orange-400" /> },
          { label: 'Automations', value: metrics.automatedCount, icon: <Zap size={12} className="text-violet-400" /> },
        ].map((stat) => (
          <div key={stat.label} className="bg-slate-900 border border-slate-700/60 rounded-lg p-2">
            <div className="flex items-center gap-1 mb-1">{stat.icon}<span className="text-[10px] text-slate-500">{stat.label}</span></div>
            <div className="text-base font-bold text-white">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Est. duration */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-xl p-3">
        <div className="flex items-center gap-2 mb-0.5">
          <Clock size={12} className="text-blue-400" />
          <span className="text-xs text-slate-400 font-medium">Est. Duration</span>
        </div>
        <div className="text-sm font-semibold text-white">{metrics.estimatedDurationDays} days</div>
        <div className="text-[10px] text-slate-600 mt-0.5">Based on task & approval counts</div>
      </div>

      {/* Bottlenecks */}
      {metrics.bottlenecks.length > 0 ? (
        <div className="bg-amber-950/40 border border-amber-700/40 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 mb-1">
            <AlertTriangle size={12} className="text-amber-400" />
            <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">Bottlenecks</span>
          </div>
          {metrics.bottlenecks.map((b, i) => (
            <div key={i} className="text-[11px] text-amber-300/80 leading-relaxed">• {b}</div>
          ))}
        </div>
      ) : (
        <div className="bg-emerald-950/40 border border-emerald-700/40 rounded-xl p-3 flex items-center gap-2">
          <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />
          <span className="text-[11px] text-emerald-300">No bottlenecks detected</span>
        </div>
      )}
    </div>
  );
};
