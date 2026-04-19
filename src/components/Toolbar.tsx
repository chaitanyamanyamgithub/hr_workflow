import React, { useState, useRef, useMemo } from 'react';
import {
  Play, Download, Upload, Undo2, Redo2, Sun, Moon,
  Share2, Save, Sparkles, FlaskConical, Check, Activity
} from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { exportWorkflow, importWorkflowFromJson } from '../utils/export';
import { copyUrlToClipboard } from '../utils/urlState';
import { isAIEnabled } from '../hooks/useAI';

interface ToolbarProps {
  onSimulate: () => void;
}

// Live complexity score calculation
function useComplexityScore(nodeCount: number, edgeCount: number, approvalCount: number) {
  return useMemo(() => {
    if (nodeCount === 0) return null;
    const maxScore = 100;
    const penalty = approvalCount * 8 + Math.max(0, nodeCount - 5) * 4;
    const score = Math.max(0, Math.min(maxScore, maxScore - penalty));
    let label: string;
    let color: string;
    let bg: string;
    let border: string;
    if (score >= 80) { label = 'Simple';   color = '#6ee7b7'; bg = 'rgba(6,52,35,0.7)';   border = 'rgba(16,185,129,0.4)'; }
    else if (score >= 55) { label = 'Medium'; color = '#fcd34d'; bg = 'rgba(80,40,0,0.7)';   border = 'rgba(245,158,11,0.4)'; }
    else { label = 'Complex'; color = '#fca5a5'; bg = 'rgba(80,10,10,0.7)'; border = 'rgba(239,68,68,0.4)'; }
    return { score, label, color, bg, border };
  }, [nodeCount, edgeCount, approvalCount]);
}

export const Toolbar: React.FC<ToolbarProps> = ({ onSimulate }) => {
  const {
    workflowName, setWorkflowName, nodes, edges,
    undo, redo, historyIndex, history,
    isDark, toggleDark, saveSnapshot, importWorkflow,
    setAiPanelOpen,
  } = useWorkflowStore();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(workflowName);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const approvalCount = nodes.filter((n) => n.type === 'approval').length;
  const complexity = useComplexityScore(nodes.length, edges.length, approvalCount);

  const handleNameCommit = () => {
    setWorkflowName(nameDraft || 'Untitled Workflow');
    setEditingName(false);
  };

  const handleSave = () => {
    saveSnapshot();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => exportWorkflow(nodes, edges, workflowName);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = importWorkflowFromJson(ev.target?.result as string);
      if (result) { importWorkflow(result.nodes, result.edges, result.name); setWorkflowName(result.name); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleShare = async () => {
    await copyUrlToClipboard(nodes, edges, workflowName);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-14 flex-shrink-0 flex items-center px-4 gap-3 select-none"
      style={{ background: '#020617', borderBottom: '1px solid rgba(30,41,59,0.8)' }}>

      {/* Logo */}
      <div className="flex items-center gap-2 mr-1 flex-shrink-0">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shadow-lg"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #7c3aed)' }}>
          <FlaskConical size={14} className="text-white" />
        </div>
        <span className="text-sm font-bold text-white hidden sm:block tracking-tight">HR Flow</span>
      </div>

      <div className="w-px h-6" style={{ background: 'rgba(30,41,59,0.8)' }} />

      {/* Editable workflow name */}
      <div className="flex-1 min-w-0">
        {editingName ? (
          <input
            autoFocus value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={handleNameCommit}
            onKeyDown={(e) => { if (e.key === 'Enter') handleNameCommit(); if (e.key === 'Escape') setEditingName(false); }}
            className="form-input max-w-xs text-sm font-semibold"
            style={{ height: '30px', padding: '0 8px', borderColor: 'rgba(59,130,246,0.6)' }}
          />
        ) : (
          <button
            onDoubleClick={() => { setNameDraft(workflowName); setEditingName(true); }}
            title="Double-click to rename"
            className="text-sm font-semibold text-slate-200 hover:text-white truncate max-w-xs block
                       transition-colors px-2 py-1 rounded-lg"
            style={{ background: 'transparent' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(30,41,59,0.6)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            {workflowName}
          </button>
        )}
      </div>

      {/* Stats + Complexity Badge */}
      <div className="hidden md:flex items-center gap-3 text-xs flex-shrink-0" style={{ color: '#475569' }}>
        <span>{nodes.length} nodes · {edges.length} edges</span>

        {complexity && (
          <span
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold"
            style={{ background: complexity.bg, border: `1px solid ${complexity.border}`, color: complexity.color }}
            title={`Complexity score: ${complexity.score}/100`}
          >
            <Activity size={11} />
            {complexity.label}
            <span className="opacity-60">{complexity.score}</span>
          </span>
        )}
      </div>

      <div className="w-px h-6 flex-shrink-0" style={{ background: 'rgba(30,41,59,0.8)' }} />

      {/* Action buttons */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" className="toolbar-btn disabled:opacity-30 disabled:cursor-not-allowed">
          <Undo2 size={15} />
        </button>
        <button onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Y)" className="toolbar-btn disabled:opacity-30 disabled:cursor-not-allowed">
          <Redo2 size={15} />
        </button>

        <div className="w-px h-5 mx-1" style={{ background: 'rgba(30,41,59,0.8)' }} />

        <button onClick={handleSave} title="Save Snapshot (Ctrl+S)" className="toolbar-btn">
          {saved ? <Check size={15} style={{ color: '#10b981' }} /> : <Save size={15} />}
        </button>
        <button onClick={handleExport} title="Export JSON" className="toolbar-btn">
          <Download size={15} />
        </button>
        <button onClick={() => fileInputRef.current?.click()} title="Import JSON" className="toolbar-btn">
          <Upload size={15} />
        </button>
        <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

        <button onClick={handleShare} title="Copy shareable URL" className="toolbar-btn">
          {copied
            ? <Check size={15} style={{ color: '#10b981' }} />
            : <Share2 size={15} />
          }
        </button>

        <div className="w-px h-5 mx-1" style={{ background: 'rgba(30,41,59,0.8)' }} />

        {/* AI Suggest — glows when Gemini is active */}
        <button
          onClick={() => setAiPanelOpen(true)}
          title={isAIEnabled ? 'AI Workflow Suggestions (Gemini Active)' : 'AI Workflow Suggestions'}
          className="toolbar-btn"
          style={{ color: '#8b5cf6' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(139,92,246,0.15)';
            (e.currentTarget as HTMLElement).style.color = '#c4b5fd';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = '';
            (e.currentTarget as HTMLElement).style.color = '#8b5cf6';
          }}
        >
          <Sparkles size={15} style={{ filter: isAIEnabled ? 'drop-shadow(0 0 4px #8b5cf6)' : undefined }} />
        </button>

        <button onClick={toggleDark} title="Toggle dark/light mode" className="toolbar-btn">
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <div className="w-px h-5 mx-1" style={{ background: 'rgba(30,41,59,0.8)' }} />

        {/* Simulate */}
        <button
          onClick={onSimulate}
          className="flex items-center gap-2 text-white text-xs font-semibold
                     px-4 py-2 rounded-lg transition-all duration-200 active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            boxShadow: '0 4px 14px rgba(59,130,246,0.35)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.15)')}
          onMouseLeave={(e) => (e.currentTarget.style.filter = '')}
        >
          <Play size={13} className="fill-white" />
          Simulate
        </button>
      </div>
    </header>
  );
};
