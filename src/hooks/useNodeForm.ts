import { useCallback } from 'react';
import type { UseFormReturn, FieldValues } from 'react-hook-form';
import { useWorkflowStore } from '../store/workflowStore';
import type { AnyNodeData } from '../types/workflow';

interface UseNodeFormOptions<T extends FieldValues> {
  nodeId: string;
  form: UseFormReturn<T>;
}

/**
 * useNodeForm — abstracts the save-to-Zustand logic for all node config forms.
 * Returns { onSave, isDirty } — keeps each form component clean.
 */
export function useNodeForm<T extends FieldValues>({ nodeId, form }: UseNodeFormOptions<T>) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const { formState: { isDirty } } = form;

  const onSave = useCallback(
    (values: T) => {
      updateNodeData(nodeId, values as unknown as Partial<AnyNodeData>);
    },
    [nodeId, updateNodeData]
  );

  return { onSave, isDirty };
}
