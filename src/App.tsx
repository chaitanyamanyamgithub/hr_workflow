import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useWorkflowStore } from './store/workflowStore';
import { NodePalette } from './components/sidebar/NodePalette';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { NodeFormPanel } from './components/forms/NodeFormPanel';
import { SimulationPanel } from './components/sandbox/SimulationPanel';
import { AISuggestionPanel } from './components/sandbox/AISuggestionPanel';
import { decodeWorkflowFromUrl } from './utils/urlState';
import { useEffect } from 'react';

function AppInner() {
  const { setSimulationOpen, importWorkflow, setWorkflowName, isDark } = useWorkflowStore();

  // Restore workflow from URL on mount
  useEffect(() => {
    const decoded = decodeWorkflowFromUrl(window.location.search);
    if (decoded) {
      importWorkflow(decoded.nodes, decoded.edges, decoded.name);
      if (decoded.name) setWorkflowName(decoded.name);
    }
  }, []);

  // Apply dark/light class to document
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light-mode', !isDark);
  }, [isDark]);

  return (
    <div className={`flex flex-col h-screen overflow-hidden ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
      {/* Top toolbar */}
      <Toolbar onSimulate={() => setSimulationOpen(true)} />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left sidebar */}
        <NodePalette />

        {/* Canvas */}
        <Canvas />

        {/* Right config panel (positioned absolute over canvas) */}
        <NodeFormPanel />
      </div>

      {/* Bottom status bar */}
      <StatusBar />

      {/* Modals */}
      <SimulationPanel />
      <AISuggestionPanel />
    </div>
  );
}

function StatusBar() {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const validationErrors = useWorkflowStore((s) => s.validationErrors);
  const historyIndex = useWorkflowStore((s) => s.historyIndex);
  const history = useWorkflowStore((s) => s.history);

  const errorCount = validationErrors.filter((e) => e.type === 'error').length;
  const warnCount = validationErrors.filter((e) => e.type === 'warning').length;

  return (
    <div className="h-7 bg-slate-950 border-t border-slate-800/80 flex items-center px-4 gap-4 text-[10px] text-slate-600 select-none flex-shrink-0">
      <span>{nodes.length} nodes · {edges.length} edges</span>
      <span>·</span>
      <span>History: {historyIndex + 1}/{history.length}</span>
      {errorCount > 0 && (
        <>
          <span>·</span>
          <span className="text-red-400">{errorCount} error{errorCount !== 1 ? 's' : ''}</span>
        </>
      )}
      {warnCount > 0 && (
        <>
          <span>·</span>
          <span className="text-amber-400">{warnCount} warning{warnCount !== 1 ? 's' : ''}</span>
        </>
      )}
      <span className="ml-auto">
        HR Workflow Designer · Press <kbd className="bg-slate-800 border border-slate-700 px-1 rounded">?</kbd> for help
      </span>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  );
}
