import React, { useCallback, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { TaskNodeData } from '../../types/workflow';
import { FormField, FormSection, SaveButton } from './FormPrimitives';
import { useNodeForm } from '../../hooks/useNodeForm';
import { generateNodeDescription, isAIEnabled } from '../../hooks/useAI';

const schema = z.object({
  label: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  assignee: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  customFields: z.array(z.object({
    id: z.string(),
    key: z.string().min(1, 'Key required'),
    value: z.string(),
  })).optional(),
});
type FormValues = z.infer<typeof schema>;

interface Props { nodeId: string; data: TaskNodeData; }

export const TaskNodeForm: React.FC<Props> = ({ nodeId, data }) => {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      label: data.label || '',
      description: data.description || '',
      assignee: data.assignee || '',
      dueDate: data.dueDate || '',
      priority: data.priority || 'medium',
      customFields: data.customFields || [],
    },
  });

  const { register, control, handleSubmit, formState: { errors }, setValue, watch } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'customFields' });
  const { onSave, isDirty } = useNodeForm({ nodeId, form });

  // ── AI Description Generator ─────────────────────────────────────────────────
  const handleAIDescription = useCallback(async () => {
    const title = watch('label');
    if (!title.trim()) { setAiError('Enter a title first'); return; }

    setAiLoading(true);
    setAiError('');
    try {
      const desc = await generateNodeDescription(title, 'task');
      setValue('description', desc, { shouldDirty: true });
    } catch {
      setAiError('AI unavailable');
    } finally {
      setAiLoading(false);
    }
  }, [watch, setValue]);

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <FormSection title="Task Details">
        <FormField label="Title" error={errors.label?.message} required>
          <input {...register('label')} className="form-input" placeholder="e.g. Setup IT Equipment" />
        </FormField>

        {/* Description with AI ✨ button */}
        <FormField label="Description" error={errors.description?.message || aiError}>
          <div className="relative">
            <textarea
              {...register('description')}
              className="form-input resize-none pr-8"
              rows={3}
              placeholder="What needs to be done?"
            />
            <button
              type="button"
              onClick={handleAIDescription}
              disabled={aiLoading}
              title={isAIEnabled ? 'Generate description with AI' : 'AI description (smart fallback)'}
              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-md flex items-center justify-center
                         transition-all duration-150 hover:scale-110 active:scale-90"
              style={{ background: isAIEnabled ? 'rgba(139,92,246,0.25)' : 'rgba(71,85,105,0.2)' }}
            >
              {aiLoading
                ? <Loader2 size={11} className="animate-spin" style={{ color: '#8b5cf6' }} />
                : <Sparkles size={11} style={{ color: isAIEnabled ? '#c4b5fd' : '#64748b' }} />
              }
            </button>
          </div>
          {isAIEnabled && (
            <p className="text-[9px] mt-0.5" style={{ color: '#7c3aed' }}>
              ✨ Gemini AI enabled — click the button to generate
            </p>
          )}
        </FormField>
      </FormSection>

      <FormSection title="Assignment">
        <FormField label="Assignee" error={errors.assignee?.message}>
          <input {...register('assignee')} className="form-input" placeholder="e.g. IT Team, John Doe" />
        </FormField>
        <FormField label="Due Date" error={errors.dueDate?.message}>
          <input type="date" {...register('dueDate')} className="form-input" />
        </FormField>
        <FormField label="Priority" error={errors.priority?.message}>
          <select {...register('priority')} className="form-input">
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
        </FormField>
      </FormSection>

      <FormSection title="Custom Fields">
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2 items-start">
              <input
                {...register(`customFields.${index}.key`)}
                className="form-input flex-1" placeholder="Key"
              />
              <input
                {...register(`customFields.${index}.value`)}
                className="form-input flex-1" placeholder="Value"
              />
              <button
                type="button" onClick={() => remove(index)}
                className="mt-0.5 p-1.5 rounded-lg transition-colors"
                style={{ color: '#f87171' }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => append({ id: `kv-${Date.now()}`, key: '', value: '' })}
            className="flex items-center gap-1.5 text-xs transition-colors"
            style={{ color: '#3b82f6' }}
          >
            <Plus size={13} /> Add custom field
          </button>
        </div>
      </FormSection>

      <SaveButton isDirty={isDirty} />
    </form>
  );
};
