import type { AutomationAction } from '../types/workflow';

export const AUTOMATION_ACTIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    params: ['to', 'subject', 'body'],
    description: 'Send an automated email notification to one or more recipients.',
    icon: '📧',
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient', 'format'],
    description: 'Generate a document from a pre-defined template and deliver it.',
    icon: '📄',
  },
  {
    id: 'notify_slack',
    label: 'Notify Slack',
    params: ['channel', 'message', 'mention'],
    description: 'Post a message to a Slack channel with optional user mentions.',
    icon: '💬',
  },
  {
    id: 'assign_task',
    label: 'Assign Task',
    params: ['assignee', 'task_title', 'due_date'],
    description: 'Automatically assign a task to a team member with a due date.',
    icon: '✅',
  },
  {
    id: 'update_status',
    label: 'Update HR Status',
    params: ['employee_id', 'status', 'effective_date'],
    description: 'Update an employee record status in the HR system.',
    icon: '🔄',
  },
  {
    id: 'create_jira',
    label: 'Create Jira Ticket',
    params: ['project', 'summary', 'assignee', 'priority'],
    description: 'Automatically create a Jira ticket for tracking.',
    icon: '🎫',
  },
];
