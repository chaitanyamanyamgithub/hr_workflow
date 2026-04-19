import React, { useState } from 'react';
import { X, Sparkles, Loader2, Wand2, ChevronRight, Zap } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { suggestWorkflow, isAIEnabled } from '../../hooks/useAI';
import type { NodeType, WorkflowNode, WorkflowEdge, AISuggestedNode } from '../../types/workflow';

const TYPE_COLORS: Record<NodeType, { bg: string; border: string; text: string }> = {
  start:     { bg: 'rgba(6,52,35,0.6)',   border: 'rgba(16,185,129,0.4)',  text: '#6ee7b7' },
  task:      { bg: 'rgba(15,30,70,0.6)',  border: 'rgba(59,130,246,0.4)',  text: '#93c5fd' },
  approval:  { bg: 'rgba(60,20,5,0.6)',   border: 'rgba(249,115,22,0.4)',  text: '#fdba74' },
  automated: { bg: 'rgba(30,10,70,0.6)',  border: 'rgba(139,92,246,0.4)',  text: '#c4b5fd' },
  end:       { bg: 'rgba(15,23,42,0.6)',  border: 'rgba(100,116,139,0.4)', text: '#94a3b8' },
};

const makeNode = (id: string, type: NodeType, label: string, description: string, x: number): WorkflowNode => ({
  id, type, position: { x, y: 200 },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: { label, description, type } as any,
});

const makeEdge = (id: string, source: string, target: string): WorkflowEdge => ({
  id, source, target, type: 'smoothstep', animated: true,
  style: { strokeWidth: 2 },
});

export const AISuggestionPanel: React.FC = () => {
  const { aiPanelOpen, setAiPanelOpen, importWorkflow, setWorkflowName } = useWorkflowStore();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AISuggestedNode[] | null>(null);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSuggestions(null);
    setApplied(false);
    setError('');

    try {
      const result = await suggestWorkflow(query.trim());
      setSuggestions(result);
    } catch {
      setError('Failed to generate suggestions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyToCanvas = () => {
    if (!suggestions) return;
    const spacing = 250;
    const nodes: WorkflowNode[] = suggestions.map((s, i) =>
      makeNode(`ai-${s.type}-${i}`, s.type, s.label, s.description, 80 + i * spacing)
    );
    const edges: WorkflowEdge[] = suggestions.slice(0, -1).map((_, i) =>
      makeEdge(`ai-e${i}`, `ai-${suggestions[i].type}-${i}`, `ai-${suggestions[i + 1].type}-${i + 1}`)
    );
    importWorkflow(nodes, edges, query);
    setWorkflowName(query);
    setApplied(true);
    setTimeout(() => setAiPanelOpen(false), 900);
  };

  if (!aiPanelOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setAiPanelOpen(false)} />

      <div className="relative w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: '#0c1220', border: '1px solid rgba(51,65,85,0.8)' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: '1px solid rgba(30,41,59,0.8)', background: 'linear-gradient(135deg, rgba(76,29,149,0.25) 0%, rgba(30,64,175,0.15) 100%)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.35)' }}>
              <Sparkles size={16} style={{ color: '#c4b5fd' }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white">AI Workflow Builder</h2>
                {isAIEnabled && (
                  <span className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
                    style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.4)', color: '#c4b5fd' }}>
                    <Zap size={8} style={{ fill: '#c4b5fd' }} /> Gemini Powered
                  </span>
                )}
              </div>
              <p className="text-[11px]" style={{ color: '#475569' }}>
                Describe your workflow — AI suggests a complete structure
              </p>
            </div>
          </div>
          <button onClick={() => setAiPanelOpen(false)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: '#475569' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
            <X size={14} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Input */}
          <div className="space-y-2">
            <label className="text-xs font-medium" style={{ color: '#64748b' }}>
              What kind of HR workflow do you need?
            </label>
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && generate()}
                className="form-input flex-1"
                placeholder="e.g. Employee Onboarding, Leave Request Approval..."
                autoFocus
              />
              <button
                onClick={generate}
                disabled={loading || !query.trim()}
                className="flex items-center gap-1.5 text-white text-xs font-semibold px-3.5 py-2 rounded-xl
                           transition-all duration-200 disabled:opacity-50 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
              >
                {loading ? <Loader2 size={13} className="animate-spin" /> : <Wand2 size={13} />}
                {loading ? 'Thinking…' : 'Generate'}
              </button>
            </div>

            {/* Quick prompts */}
            <div className="flex gap-1.5 flex-wrap">
              {['Employee Onboarding', 'Leave Approval', 'Employee Offboarding'].map((s) => (
                <button key={s} onClick={() => setQuery(s)}
                  className="text-[10px] px-2 py-1 rounded-lg transition-colors"
                  style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(51,65,85,0.6)', color: '#64748b' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#64748b')}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="text-xs rounded-xl px-3 py-2"
              style={{ background: 'rgba(80,10,10,0.5)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
              {error}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-10 rounded-xl animate-pulse"
                  style={{ background: 'rgba(30,41,59,0.4)', animationDelay: `${i * 80}ms` }} />
              ))}
            </div>
          )}

          {/* Suggestions */}
          {suggestions && !loading && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#475569' }}>
                  Suggested Structure
                </h3>
                <span className="text-[10px]" style={{ color: '#334155' }}>
                  {suggestions.length} nodes
                </span>
              </div>
              <div className="space-y-1.5">
                {suggestions.map((node, i) => {
                  const cols = TYPE_COLORS[node.type];
                  return (
                    <div key={i} className="flex items-center gap-3">
                      {i > 0 && (
                        <ChevronRight size={10} className="ml-10 flex-shrink-0" style={{ color: '#1e293b' }} />
                      )}
                      {i === 0 && <div className="w-5" />}
                      <span className="text-[10px] font-semibold capitalize px-2 py-1 rounded-md flex-shrink-0 w-20 text-center"
                        style={{ background: cols.bg, border: `1px solid ${cols.border}`, color: cols.text }}>
                        {node.type}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{node.label}</div>
                        <div className="text-[10px] truncate" style={{ color: '#475569' }}>{node.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={applyToCanvas}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold
                           text-white transition-all duration-200 active:scale-98"
                style={{
                  background: applied
                    ? 'linear-gradient(135deg, #059669, #047857)'
                    : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                  boxShadow: applied ? '0 4px 16px rgba(5,150,105,0.3)' : '0 4px 16px rgba(124,58,237,0.3)',
                }}
              >
                {applied ? '✓ Applied to Canvas!' : '→ Apply to Canvas'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
