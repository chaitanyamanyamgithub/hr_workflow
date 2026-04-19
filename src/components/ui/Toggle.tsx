import React from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  hint?: string;
  id?: string;
  size?: 'sm' | 'md';
  accentColor?: string;
  disabled?: boolean;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  hint,
  id,
  size = 'sm',
  accentColor = '#3b82f6',
  disabled = false,
}) => {
  const uid = id || `toggle-${Math.random().toString(36).slice(2)}`;
  const trackW = size === 'sm' ? 32 : 40;
  const trackH = size === 'sm' ? 18 : 22;
  const thumbS = size === 'sm' ? 12 : 16;
  const thumbOff = 3;
  const thumbOn = trackW - thumbS - thumbOff;

  return (
    <label
      htmlFor={uid}
      className={`flex items-start gap-2.5 cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <button
        role="switch"
        id={uid}
        type="button"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="relative flex-shrink-0 rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2"
        style={{
          width: trackW,
          height: trackH,
          background: checked ? accentColor : '#1e293b',
          border: `1px solid ${checked ? accentColor : 'rgba(71,85,105,0.5)'}`,
        }}
      >
        <span
          className="absolute rounded-full bg-white transition-all duration-200 shadow"
          style={{
            width: thumbS,
            height: thumbS,
            top: thumbOff - 0.5,
            left: checked ? thumbOn : thumbOff,
          }}
        />
      </button>
      {(label || hint) && (
        <div>
          {label && (
            <div className="text-xs font-medium text-slate-300">{label}</div>
          )}
          {hint && (
            <div className="text-[10px] text-slate-600 mt-0.5">{hint}</div>
          )}
        </div>
      )}
    </label>
  );
};
