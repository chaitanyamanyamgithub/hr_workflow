import React from 'react';
import { Loader2 } from 'lucide-react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type Size = 'xs' | 'sm' | 'md';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: boolean;
}

const VARIANT_STYLES: Record<Variant, string> = {
  primary:   'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-900/30 border border-blue-500/30',
  secondary: 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700',
  ghost:     'bg-transparent hover:bg-slate-800 text-slate-400 hover:text-slate-200',
  danger:    'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/30',
  success:   'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-600/30',
};

const SIZE_STYLES: Record<Size, string> = {
  xs: 'h-6 px-2 text-[10px] gap-1 rounded-lg',
  sm: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg',
  md: 'h-8 px-3 text-xs gap-2 rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'sm',
  loading,
  icon,
  iconRight = false,
  children,
  className = '',
  disabled,
  ...props
}) => (
  <button
    {...props}
    disabled={disabled || loading}
    className={`
      inline-flex items-center justify-center font-medium
      transition-all duration-150 active:scale-95
      disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
      ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${className}
    `}
  >
    {loading && <Loader2 size={11} className="animate-spin flex-shrink-0" />}
    {!loading && icon && !iconRight && <span className="flex-shrink-0">{icon}</span>}
    {children}
    {!loading && icon && iconRight && <span className="flex-shrink-0">{icon}</span>}
  </button>
);
