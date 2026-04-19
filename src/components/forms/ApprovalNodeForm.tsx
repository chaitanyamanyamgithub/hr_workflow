import React, { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWorkflowStore } from '../../store/workflowStore';
import type { ApprovalNodeData } from '../../types/workflow';
import { FormField, FormSection, SaveButton } from './FormPrimitives';

const schema = z.object({
  label: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  approverRole: z.enum(['Manager', 'HRBP', 'Director', 'CEO'], {
    required_error: 'Approver role is required',
  }),
  autoApproveThreshold: z.coerce.number().min(0).max(100).optional(),
  escalationDays: z.coerce.number().min(1).max(30).optional(),
  requireComment: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props { nodeId: string; data: ApprovalNodeData; }

export const ApprovalNodeForm: React.FC<Props> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      label: data.label || 'Approval',
      description: data.description || '',
      approverRole: data.approverRole || 'Manager',
      autoApproveThreshold: data.autoApproveThreshold ?? 0,
      escalationDays: data.escalationDays ?? 3,
      requireComment: data.requireComment ?? false,
    },
  });

  const onSubmit = useCallback((values: FormValues) => {
    updateNodeData(nodeId, values as Partial<ApprovalNodeData>);
  }, [nodeId, updateNodeData]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="Approval Details">
        <FormField label="Title" error={errors.label?.message} required>
          <input {...register('label')} className="form-input" placeholder="e.g. Manager Sign-off" />
        </FormField>
        <FormField label="Description" error={errors.description?.message}>
          <textarea {...register('description')} className="form-input resize-none" rows={2} placeholder="What requires approval?" />
        </FormField>
      </FormSection>

      <FormSection title="Approver Configuration">
        <FormField label="Approver Role" error={errors.approverRole?.message} required>
          <select {...register('approverRole')} className="form-input">
            <option value="Manager">Manager</option>
            <option value="HRBP">HRBP</option>
            <option value="Director">Director</option>
            <option value="CEO">CEO</option>
          </select>
        </FormField>

        <FormField
          label="Auto-approve if score ≥ (%)"
          error={errors.autoApproveThreshold?.message}
          hint="Set to 0 to disable auto-approval"
        >
          <input
            type="number" min={0} max={100}
            {...register('autoApproveThreshold', { valueAsNumber: true })}
            className="form-input"
            placeholder="0"
          />
        </FormField>

        <FormField
          label="Escalation after (days)"
          error={errors.escalationDays?.message}
          hint="Auto-escalate if no response within N days"
        >
          <input
            type="number" min={1} max={30}
            {...register('escalationDays', { valueAsNumber: true })}
            className="form-input"
            placeholder="3"
          />
        </FormField>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id={`req-comment-${nodeId}`}
            {...register('requireComment')}
            className="w-4 h-4 rounded border-slate-600 bg-slate-800 accent-blue-500"
          />
          <label htmlFor={`req-comment-${nodeId}`} className="text-xs text-slate-300">
            Require comment from approver
          </label>
        </div>
      </FormSection>

      <SaveButton isDirty={isDirty} />
    </form>
  );
};
