import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { WorkflowNode, WorkflowEdge, NodeType } from '../../types/workflow';
import { LayoutTemplate, Briefcase, FileCheck, UserPlus } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

const makeNode = (
  id: string, type: NodeType, label: string, x: number, y: number,
  extra: Record<string, unknown> = {}
): WorkflowNode => ({
  id, type,
  position: { x, y },
  data: { label, type, ...extra } as WorkflowNode['data'],
});

const makeEdge = (id: string, source: string, target: string): WorkflowEdge => ({
  id, source, target, type: 'smoothstep', animated: true, style: { strokeWidth: 2 },
});

const TEMPLATES: Template[] = [
  {
    id: 'onboarding',
    name: 'Employee Onboarding',
    description: '5-step hire-to-active flow',
    icon: <UserPlus size={16} className="text-emerald-400" />,
    nodes: [
      makeNode('t-s1', 'start', 'Hire Accepted', 80, 180, { description: 'Offer letter signed' }),
      makeNode('t-t1', 'task', 'IT Setup', 320, 80, { assignee: 'IT Team', description: 'Provision laptop, email, accounts' }),
      makeNode('t-t2', 'task', 'HR Documentation', 320, 240, { assignee: 'HR Admin', description: 'Collect I-9, NOC, emergency contacts' }),
      makeNode('t-a1', 'approval', 'Background Check', 560, 160, { approverRole: 'HRBP', description: 'Verify background and references' }),
      makeNode('t-au1', 'automated', 'Send Welcome Email', 780, 160, { actionId: 'send_email', actionLabel: 'Send Email', description: 'Day-1 orientation details' }),
      makeNode('t-e1', 'end', 'Employee Active', 1000, 160, { endMessage: 'Employee fully onboarded 🎉' }),
    ],
    edges: [
      makeEdge('te1', 't-s1', 't-t1'),
      makeEdge('te2', 't-s1', 't-t2'),
      makeEdge('te3', 't-t1', 't-a1'),
      makeEdge('te4', 't-t2', 't-a1'),
      makeEdge('te5', 't-a1', 't-au1'),
      makeEdge('te6', 't-au1', 't-e1'),
    ],
  },
  {
    id: 'leave',
    name: 'Leave Approval',
    description: 'Request → approve → notify',
    icon: <FileCheck size={16} className="text-blue-400" />,
    nodes: [
      makeNode('l-s1', 'start', 'Leave Requested', 80, 180, { description: 'Employee submits leave form' }),
      makeNode('l-t1', 'task', 'Submit Request', 300, 180, { assignee: 'Employee', description: 'Fill leave form with dates & reason' }),
      makeNode('l-a1', 'approval', 'Manager Approval', 520, 180, { approverRole: 'Manager', escalationDays: 2 }),
      makeNode('l-au1', 'automated', 'Update HR System', 740, 100, { actionId: 'update_status', actionLabel: 'Update HR Status' }),
      makeNode('l-au2', 'automated', 'Notify Employee', 740, 260, { actionId: 'send_email', actionLabel: 'Send Email' }),
      makeNode('l-e1', 'end', 'Leave Approved', 960, 180, { generateSummary: true }),
    ],
    edges: [
      makeEdge('le1', 'l-s1', 'l-t1'),
      makeEdge('le2', 'l-t1', 'l-a1'),
      makeEdge('le3', 'l-a1', 'l-au1'),
      makeEdge('le4', 'l-a1', 'l-au2'),
      makeEdge('le5', 'l-au1', 'l-e1'),
      makeEdge('le6', 'l-au2', 'l-e1'),
    ],
  },
  {
    id: 'offboarding',
    name: 'Document Verification',
    description: 'Collect, verify, archive docs',
    icon: <Briefcase size={16} className="text-orange-400" />,
    nodes: [
      makeNode('d-s1', 'start', 'Doc Request', 80, 180),
      makeNode('d-t1', 'task', 'Collect Documents', 300, 180, { assignee: 'HR Coordinator', priority: 'high' }),
      makeNode('d-a1', 'approval', 'Director Sign-off', 520, 180, { approverRole: 'Director' }),
      makeNode('d-au1', 'automated', 'Generate Doc Package', 740, 180, { actionId: 'generate_doc', actionLabel: 'Generate Document' }),
      makeNode('d-e1', 'end', 'Docs Verified', 960, 180, { endMessage: 'All documents verified and archived', generateSummary: true }),
    ],
    edges: [
      makeEdge('de1', 'd-s1', 'd-t1'),
      makeEdge('de2', 'd-t1', 'd-a1'),
      makeEdge('de3', 'd-a1', 'd-au1'),
      makeEdge('de4', 'd-au1', 'd-e1'),
    ],
  },
];

export const TemplatesPanel: React.FC = () => {
  const { importWorkflow, setWorkflowName } = useWorkflowStore();

  const applyTemplate = (tpl: Template) => {
    importWorkflow(tpl.nodes, tpl.edges, tpl.name);
    setWorkflowName(tpl.name);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-2">
      <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold mb-3">
        Pre-built workflows
      </p>
      {TEMPLATES.map((tpl) => (
        <div
          key={tpl.id}
          className="bg-slate-900 border border-slate-700/60 rounded-xl p-3 hover:border-slate-600 transition-all cursor-default group"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
              {tpl.icon}
            </div>
            <div>
              <div className="text-xs font-semibold text-white">{tpl.name}</div>
              <div className="text-[10px] text-slate-500">{tpl.description}</div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-600">
              {tpl.nodes.length} nodes · {tpl.edges.length} edges
            </span>
            <button
              onClick={() => applyTemplate(tpl)}
              className="text-[10px] bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 rounded-lg transition-colors font-medium"
            >
              Use Template
            </button>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-2 p-3 bg-slate-900/50 border border-dashed border-slate-700/50 rounded-xl">
        <LayoutTemplate size={14} className="text-slate-600" />
        <span className="text-[11px] text-slate-600">More templates coming soon</span>
      </div>
    </div>
  );
};
