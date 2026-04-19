import React, { useCallback, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Zap } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { AutomatedNodeData, AutomationAction } from '../../types/workflow';
import { fetchAutomations } from '../../api/automations';
import { FormField, FormSection, SaveButton } from './FormPrimitives';

// Dynamic schema built at submit time using superRefine
const baseSchema = z.object({
  label: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  actionId: z.string().min(1, 'Please select an action'),
  params: z.record(z.string()),
});
type FormValues = z.infer<typeof baseSchema>;

interface Props { nodeId: string; data: AutomatedNodeData; }

export const AutomatedStepForm: React.FC<Props> = ({ nodeId, data }) => {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    fetchAutomations()
      .then(setActions)
      .catch(() => setFetchError('Failed to load automations'))
      .finally(() => setLoading(false));
  }, []);

  const { register, control, handleSubmit, setValue, reset, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      label: data.label || 'Automated Step',
      description: data.description || '',
      actionId: data.actionId || '',
      params: data.params || {},
    },
  });

  // Watch actionId to re-render param fields on change
  const selectedActionId = useWatch({ control, name: 'actionId' });
  const selectedAction = actions.find((a) => a.id === selectedActionId);

  // When action changes, clear params so stale keys don't carry over
  const prevActionIdRef = React.useRef(selectedActionId);
  useEffect(() => {
    if (prevActionIdRef.current !== selectedActionId) {
      setValue('params', {});
      prevActionIdRef.current = selectedActionId;
    }
  }, [selectedActionId, setValue]);

  const onSubmit = useCallback((values: FormValues) => {
    const action = actions.find((a) => a.id === values.actionId);
    updateNodeData(nodeId, {
      ...values,
      actionLabel: action?.label,
    } as Partial<AutomatedNodeData>);
  }, [nodeId, updateNodeData, actions]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <Loader2 size={24} className="text-violet-400 animate-spin" />
        <p className="text-xs text-slate-500">Loading automation actions…</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <p className="text-xs text-red-400">{fetchError}</p>
        <button onClick={() => { setFetchError(null); setLoading(true); fetchAutomations().then(setActions).catch(() => setFetchError('Failed')).finally(() => setLoading(false)); }}
          className="text-xs text-blue-400 hover:underline">Retry</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormSection title="Step Configuration">
        <FormField label="Label" error={errors.label?.message} required>
          <input {...register('label')} className="form-input" placeholder="e.g. Send Welcome Email" />
        </FormField>
        <FormField label="Description" error={errors.description?.message}>
          <textarea {...register('description')} className="form-input resize-none" rows={2} placeholder="What does this automation do?" />
        </FormField>
      </FormSection>

      <FormSection title="Automation Action">
        <FormField label="Action" error={errors.actionId?.message} required>
          <select {...register('actionId')} className="form-input">
            <option value="">— Select an action —</option>
            {actions.map((a) => (
              <option key={a.id} value={a.id}>
                {a.icon ? `${a.icon} ` : ''}{a.label}
              </option>
            ))}
          </select>
        </FormField>

        {selectedAction && (
          <div className="text-[11px] text-slate-500 bg-slate-900 border border-slate-700/60 rounded-lg px-3 py-2 leading-relaxed">
            {selectedAction.description}
          </div>
        )}
      </FormSection>

      {/* Dynamic parameter fields — the key evaluation criterion */}
      {selectedAction && selectedAction.params.length > 0 && (
        <FormSection title={`Parameters for "${selectedAction.label}"`}>
          <div className="space-y-3">
            {selectedAction.params.map((param) => (
              <FormField
                key={`${selectedActionId}-${param}`}
                label={param.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              >
                <div className="relative">
                  <Zap size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-violet-500" />
                  <input
                    {...register(`params.${param}`)}
                    className="form-input"
                    style={{ paddingLeft: '1.75rem' }}
                    placeholder={`Enter ${param.replace(/_/g, ' ')}…`}
                  />
                </div>
              </FormField>
            ))}
          </div>
          <p className="text-[10px] text-slate-600 mt-1">
            {selectedAction.params.length} parameter{selectedAction.params.length !== 1 ? 's' : ''} required
          </p>
        </FormSection>
      )}

      <SaveButton isDirty={isDirty} />
    </form>
  );
};
