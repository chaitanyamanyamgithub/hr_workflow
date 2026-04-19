import React, { useState } from 'react';
import { Play, ClipboardList, CheckSquare, Zap, Flag, Search, LayoutTemplate, History, BarChart2, ShieldAlert } from 'lucide-react';
import type { NodeType } from '../../types/workflow';
import { useWorkflowStore } from '../../store/workflowStore';
import { TemplatesPanel } from './TemplatesPanel';
import { VersionHistory } from './VersionHistory';
import { ComplexityPanel } from './ComplexityPanel';
import { AuditLogPanel } from './AuditLogPanel';

interface PaletteItem {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
  bg: string;
  border: string;
  barGradient: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    icon: <Play size={14} style={{ color: '#10b981', fill: '#10b981', marginLeft: 1 }} />,
    accent: '#10b981',
    bg: 'rgba(6,52,35,0.5)',
    border: 'rgba(16,185,129,0.25)',
    barGradient: 'linear-gradient(90deg,#10b981,#059669)',
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Manual step with assignee',
    icon: <ClipboardList size={14} style={{ color: '#3b82f6' }} />,
    accent: '#3b82f6',
    bg: 'rgba(15,30,70,0.5)',
    border: 'rgba(59,130,246,0.25)',
    barGradient: 'linear-gradient(90deg,#3b82f6,#2563eb)',
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Requires sign-off',
    icon: <CheckSquare size={14} style={{ color: '#f97316' }} />,
    accent: '#f97316',
    bg: 'rgba(60,20,5,0.5)',
    border: 'rgba(249,115,22,0.25)',
    barGradient: 'linear-gradient(90deg,#f97316,#ea580c)',
  },
  {
    type: 'automated',
    label: 'Automated',
    description: 'Run automation action',
    icon: <Zap size={14} style={{ color: '#8b5cf6', fill: '#8b5cf6' }} />,
    accent: '#8b5cf6',
    bg: 'rgba(30,10,70,0.5)',
    border: 'rgba(139,92,246,0.25)',
    barGradient: 'linear-gradient(90deg,#8b5cf6,#7c3aed)',
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow exit point',
    icon: <Flag size={14} style={{ color: '#64748b' }} />,
    accent: '#64748b',
    bg: 'rgba(15,23,42,0.6)',
    border: 'rgba(100,116,139,0.25)',
    barGradient: 'linear-gradient(90deg,#64748b,#475569)',
  },
];

type SidebarTab = 'nodes' | 'templates' | 'history' | 'audit' | 'metrics';

const TABS: { id: SidebarTab; icon: React.ReactNode; label: string }[] = [
  { id: 'nodes',     icon: <ClipboardList size={15} />,   label: 'Nodes'     },
  { id: 'templates', icon: <LayoutTemplate size={15} />,  label: 'Templates' },
  { id: 'history',   icon: <History size={15} />,         label: 'Versions'  },
  { id: 'audit',     icon: <ShieldAlert size={15} />,     label: 'Audit'     },
  { id: 'metrics',   icon: <BarChart2 size={15} />,       label: 'Metrics'   },
];

export const NodePalette: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<SidebarTab>('nodes');
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);

  const nodeCounts = nodes.reduce<Record<string, number>>((acc, n) => {
    if (n.type) acc[n.type] = (acc[n.type] || 0) + 1;
    return acc;
  }, {});

  const filtered = PALETTE_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('application/reactflow-type', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="w-72 flex-shrink-0 h-full flex flex-col overflow-hidden"
      style={{ background: '#020617', borderRight: '1px solid rgba(30,41,59,0.8)' }}>

      {/* Tab bar */}
      <div className="flex flex-shrink-0" style={{ borderBottom: '1px solid rgba(30,41,59,0.8)' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            title={tab.label}
            className="flex-1 flex flex-col items-center gap-0.5 py-2.5 transition-all duration-150 whitespace-nowrap px-1"
            style={{
              fontSize: '9px',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: activeTab === tab.id ? '#3b82f6' : '#475569',
              borderBottom: activeTab === tab.id ? '2px solid #3b82f6' : '2px solid transparent',
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* NODES TAB */}
      {activeTab === 'nodes' && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Search */}
          <div className="p-3 flex-shrink-0">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
              <input
                type="text"
                placeholder="Search nodes…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '1.75rem' }}
              />
            </div>
          </div>

          <div className="px-3 pb-2 flex-shrink-0">
            <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: '#334155' }}>
              Drag to canvas
            </span>
          </div>

          {/* Node type cards */}
          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2 scrollbar-thin">
            {filtered.map((item) => (
              <div
                key={item.type}
                draggable
                onDragStart={(e) => handleDragStart(e, item.type)}
                className="relative cursor-grab active:cursor-grabbing rounded-xl transition-all duration-150 select-none"
                style={{
                  background: item.bg,
                  border: `1px solid ${item.border}`,
                  backdropFilter: 'blur(8px)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.filter = 'brightness(1.3)';
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.filter = '';
                  (e.currentTarget as HTMLElement).style.transform = '';
                }}
              >
                {/* Accent bar */}
                <div className="h-0.5 rounded-t-xl" style={{ background: item.barGradient }} />
                <div className="p-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md flex items-center justify-center"
                        style={{ background: 'rgba(0,0,0,0.25)' }}>
                        {item.icon}
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-slate-100">{item.label}</div>
                        <div className="text-[10px]" style={{ color: '#475569' }}>{item.description}</div>
                      </div>
                    </div>
                    {nodeCounts[item.type] !== undefined && (
                      <span className="text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
                        style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(71,85,105,0.4)', color: '#64748b' }}>
                        {nodeCounts[item.type]}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-8 text-[11px]" style={{ color: '#334155' }}>
                No nodes match "{search}"
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex-shrink-0 grid grid-cols-2 gap-2 p-3"
            style={{ borderTop: '1px solid rgba(30,41,59,0.8)' }}>
            {[
              { label: 'Nodes', value: nodes.length, color: '#3b82f6' },
              { label: 'Edges', value: edges.length, color: '#64748b' },
            ].map((s) => (
              <div key={s.label} className="rounded-lg p-2 text-center"
                style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(30,41,59,0.8)' }}>
                <div className="text-base font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-[10px]" style={{ color: '#475569' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'templates' && <TemplatesPanel />}
      {activeTab === 'history'   && <VersionHistory />}
      {activeTab === 'audit'     && <AuditLogPanel />}
      {activeTab === 'metrics'   && <ComplexityPanel />}
    </aside>
  );
};
