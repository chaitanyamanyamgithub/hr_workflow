import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AISuggestedNode, NodeType } from '../types/workflow';

// Vite exposes env vars on import.meta.env at build time
declare const __VITE_GEMINI_KEY__: string | undefined;
const API_KEY = (import.meta as unknown as { env: Record<string, string> }).env?.VITE_GEMINI_API_KEY;

function getClient() {
  if (!API_KEY) return null;
  return new GoogleGenerativeAI(API_KEY);
}

// ─── suggestWorkflow ──────────────────────────────────────────────────────────
export async function suggestWorkflow(workflowName: string): Promise<AISuggestedNode[]> {
  const client = getClient();

  if (!client) {
    // Smart fallback (no API key)
    return getFallbackSuggestion(workflowName);
  }

  const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `You are an HR workflow design expert. 
Given the workflow name: "${workflowName}", suggest a sequence of 4-6 workflow nodes.

Return ONLY a valid JSON array with this exact shape, no markdown, no explanation:
[
  { "type": "start", "label": "...", "description": "..." },
  { "type": "task",  "label": "...", "description": "..." },
  ...
]

Valid types: "start" | "task" | "approval" | "automated" | "end"
Rules:
- First node must be type "start"
- Last node must be type "end"
- Keep labels short (3-5 words max)
- Descriptions should be 1 sentence, action-oriented
- Be specific to the "${workflowName}" context`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Strip markdown code fences if present
    const jsonText = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const parsed = JSON.parse(jsonText) as AISuggestedNode[];

    // Validate structure
    if (!Array.isArray(parsed) || parsed.length < 2) throw new Error('Invalid response');
    return parsed.map((n) => ({
      type: (n.type as NodeType) || 'task',
      label: n.label || 'Step',
      description: n.description || '',
    }));
  } catch {
    return getFallbackSuggestion(workflowName);
  }
}

// ─── generateNodeDescription ──────────────────────────────────────────────────
export async function generateNodeDescription(
  nodeTitle: string,
  nodeType: string
): Promise<string> {
  const client = getClient();

  if (!client) {
    return `${nodeType === 'task' ? 'Complete' : 'Process'} the "${nodeTitle}" step as part of the HR workflow.`;
  }

  const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `Write a single professional description sentence (max 15 words) for an HR workflow node titled "${nodeTitle}" of type "${nodeType}". Return ONLY the sentence, no quotes, no explanation.`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim().replace(/^["']|["']$/g, '');
  } catch {
    return `Handle the "${nodeTitle}" step within the HR process workflow.`;
  }
}

// ─── Fallback (keyword-based, no API) ────────────────────────────────────────
const FALLBACKS: Record<string, AISuggestedNode[]> = {
  onboarding: [
    { type: 'start',     label: 'Onboarding Initiated',    description: 'Triggered when offer letter is accepted by the candidate.' },
    { type: 'task',      label: 'Provision IT Access',      description: 'Set up laptop, email accounts, and system credentials.' },
    { type: 'approval',  label: 'Background Verification',  description: 'HRBP verifies background check and references.' },
    { type: 'automated', label: 'Send Welcome Email',        description: 'Automatically send Day-1 orientation details to employee.' },
    { type: 'task',      label: 'Complete HR Documentation', description: 'Collect I-9, emergency contacts, and policy acknowledgements.' },
    { type: 'end',       label: 'Employee Active',           description: 'Employee is fully onboarded and marked active in HR system.' },
  ],
  leave: [
    { type: 'start',     label: 'Leave Requested',    description: 'Employee submits leave application with reason and dates.' },
    { type: 'task',      label: 'Submit Leave Form',   description: 'Employee fills the leave request form with all required details.' },
    { type: 'approval',  label: 'Manager Approval',    description: 'Direct manager reviews and approves or rejects the leave request.' },
    { type: 'automated', label: 'Update HR System',    description: 'Automatically update employee leave balance in HR platform.' },
    { type: 'automated', label: 'Notify Employee',     description: 'Send approval/rejection email notification to the employee.' },
    { type: 'end',       label: 'Leave Processed',     description: 'Leave request fully processed and recorded in HR system.' },
  ],
  offboarding: [
    { type: 'start',     label: 'Exit Initiated',         description: 'Employee submits resignation or exit is initiated by HR.' },
    { type: 'task',      label: 'Knowledge Transfer',      description: 'Employee documents processes and trains replacement.' },
    { type: 'approval',  label: 'Director Sign-off',       description: 'Director approves exit clearance and final settlement.' },
    { type: 'automated', label: 'Revoke System Access',    description: 'Automatically revoke all system accounts and credentials.' },
    { type: 'automated', label: 'Process Final Payment',   description: 'Trigger payroll for final settlement calculation.' },
    { type: 'end',       label: 'Offboarding Complete',    description: 'Employee fully offboarded and exit formalities completed.' },
  ],
  default: [
    { type: 'start',     label: 'Process Started',       description: 'Workflow initiated and ready for processing.' },
    { type: 'task',      label: 'Primary Action',         description: 'Complete the primary manual action required for this step.' },
    { type: 'approval',  label: 'Manager Approval',       description: 'Manager reviews and provides sign-off to proceed.' },
    { type: 'automated', label: 'Send Notification',      description: 'Automatically notify relevant stakeholders via email.' },
    { type: 'end',       label: 'Process Complete',       description: 'All steps processed and workflow completed successfully.' },
  ],
};

function getFallbackSuggestion(query: string): AISuggestedNode[] {
  const q = query.toLowerCase();
  if (q.includes('onboard') || q.includes('hire') || q.includes('join')) return FALLBACKS.onboarding;
  if (q.includes('leave') || q.includes('vacation') || q.includes('absence')) return FALLBACKS.leave;
  if (q.includes('offboard') || q.includes('exit') || q.includes('resign')) return FALLBACKS.offboarding;
  return FALLBACKS.default;
}

export const isAIEnabled = !!API_KEY;
