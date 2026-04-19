import React from 'react';

type BadgeVariant = 'blue' | 'green' | 'orange' | 'violet' | 'slate' | 'red' | 'amber';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  dot?: boolean;
}

const BADGE_STYLES: Record<BadgeVariant, { bg: string; text: string; border: string; dot: string }> = {
  blue:   { bg: 'rgba(15,30,70,0.8)',   text: '#93c5fd', border: 'rgba(59,130,246,0.3)',  dot: '#3b82f6' },
  green:  { bg: 'rgba(6,52,35,0.8)',    text: '#6ee7b7', border: 'rgba(16,185,129,0.3)',  dot: '#10b981' },
  orange: { bg: 'rgba(60,20,5,0.8)',    text: '#fdba74', border: 'rgba(249,115,22,0.3)',  dot: '#f97316' },
  violet: { bg: 'rgba(30,10,70,0.8)',   text: '#c4b5fd', border: 'rgba(139,92,246,0.3)',  dot: '#8b5cf6' },
  slate:  { bg: 'rgba(15,23,42,0.8)',   text: '#94a3b8', border: 'rgba(100,116,139,0.3)', dot: '#64748b' },
  red:    { bg: 'rgba(80,10,10,0.8)',   text: '#fca5a5', border: 'rgba(239,68,68,0.3)',   dot: '#ef4444' },
  amber:  { bg: 'rgba(80,40,0,0.8)',    text: '#fcd34d', border: 'rgba(245,158,11,0.3)',  dot: '#f59e0b' },
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'slate',
  children,
  icon,
  className = '',
  dot,
}) => {
  const s = BADGE_STYLES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${className}`}
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: s.dot }} />
      )}
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
};
