import React from 'react';
import { Save } from 'lucide-react';

// ─── FormField ────────────────────────────────────────────────────────────────
interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}
export const FormField: React.FC<FormFieldProps> = ({ label, error, required, children, hint }) => (
  <div className="space-y-1">
    <label className="text-xs font-medium text-slate-300 flex items-center gap-1">
      {label}
      {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {hint && !error && <p className="text-[10px] text-slate-600">{hint}</p>}
    {error && <p className="text-[10px] text-red-400">{error}</p>}
  </div>
);

// ─── FormSection ──────────────────────────────────────────────────────────────
interface FormSectionProps {
  title: string;
  children: React.ReactNode;
}
export const FormSection: React.FC<FormSectionProps> = ({ title, children }) => (
  <div className="space-y-3">
    <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-800 pb-1">
      {title}
    </h4>
    {children}
  </div>
);

// ─── SaveButton ───────────────────────────────────────────────────────────────
export const SaveButton: React.FC<{ isDirty: boolean }> = ({ isDirty }) => (
  <button
    type="submit"
    className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold
                transition-all duration-200 ${isDirty
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/40'
                  : 'bg-slate-800 text-slate-500 cursor-default'
                }`}
  >
    <Save size={13} />
    {isDirty ? 'Save Changes' : 'No changes'}
  </button>
);
