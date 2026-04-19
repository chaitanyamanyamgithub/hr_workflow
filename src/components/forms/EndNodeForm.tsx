import React, { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useWorkflowStore } from '../../store/workflowStore';
import type { EndNodeData } from '../../types/workflow';
import { FormField, FormSection, SaveButton } from './FormPrimitives';

const schema = z.object({
  label: z.string().min(1, 'Title is required'),
  endMessage: z.string().optional(),
  generateSummary: z.boolean().optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props { nodeId: string; data: EndNodeData; }

export const EndNodeForm: React.FC<Props> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      label: data.label || 'End',
      endMessage: data.endMessage || '',
      generateSummary: data.generateSummary ?? false,
    },
  });

  const onSubmit = useCallback((values: FormValues) => {
    updateNodeData(nodeId, values as Partial<EndNodeData>);
  }, [nodeId, updateNodeData]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="End State">
        <FormField label="Title" error={errors.label?.message} required>
          <input {...register('label')} className="form-input" placeholder="e.g. Employee Onboarded" />
        </FormField>
        <FormField label="Completion Message" error={errors.endMessage?.message}
          hint="Shown to stakeholders when the workflow completes">
          <textarea
            {...register('endMessage')}
            className="form-input resize-none" rows={3}
            placeholder="e.g. All onboarding steps completed successfully 🎉"
          />
        </FormField>
      </FormSection>

      <FormSection title="Options">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id={`gen-summary-${nodeId}`}
            {...register('generateSummary')}
            className="w-4 h-4 rounded border-slate-600 bg-slate-800 accent-blue-500"
          />
          <div>
            <label htmlFor={`gen-summary-${nodeId}`} className="text-xs text-slate-300 block">
              Generate summary report
            </label>
            <p className="text-[10px] text-slate-600">Auto-generate a PDF summary of all workflow steps</p>
          </div>
        </div>
      </FormSection>

      <SaveButton isDirty={isDirty} />
    </form>
  );
};
