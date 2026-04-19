import React, { useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { StartNodeData } from '../../types/workflow';
import { FormField, FormSection, SaveButton } from './FormPrimitives';

const schema = z.object({
  label: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  metadata: z.array(z.object({
    id: z.string(),
    key: z.string().min(1, 'Key required'),
    value: z.string(),
  })).optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props { nodeId: string; data: StartNodeData; }

export const StartNodeForm: React.FC<Props> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const { register, control, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { label: data.label || 'Start', description: data.description || '', metadata: data.metadata || [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'metadata' });

  const onSubmit = useCallback((values: FormValues) => {
    updateNodeData(nodeId, values as Partial<StartNodeData>);
  }, [nodeId, updateNodeData]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="Basic Info">
        <FormField label="Workflow Title" error={errors.label?.message} required>
          <input {...register('label')} className="form-input" placeholder="e.g. Employee Onboarding Started" />
        </FormField>
        <FormField label="Description" error={errors.description?.message}>
          <textarea {...register('description')} className="form-input resize-none" rows={2} placeholder="Optional context..." />
        </FormField>
      </FormSection>

      <FormSection title="Metadata">
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2 items-start">
              <input {...register(`metadata.${index}.key`)} className="form-input flex-1" placeholder="Key" />
              <input {...register(`metadata.${index}.value`)} className="form-input flex-1" placeholder="Value" />
              <button type="button" onClick={() => remove(index)} className="mt-0.5 p-1.5 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => append({ id: `kv-${Date.now()}`, key: '', value: '' })}
            className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Plus size={13} /> Add field
          </button>
        </div>
      </FormSection>

      <SaveButton isDirty={isDirty} />
    </form>
  );
};
