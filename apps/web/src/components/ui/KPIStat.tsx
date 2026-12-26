// Used by AdminApprovalsPage.tsx, AdminLabsPage.tsx, AdminOverviewPage.tsx and other modules.
import React from 'react';
import { cn } from '@/lib/utils';

interface KPIStatProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  accent?: 'teal' | 'nile' | 'lemon' | 'danger';
  className?: string;
}

export function KPIStat({ label, value, hint, icon, accent = 'teal', className }: KPIStatProps) {
  const isTeal = accent === 'teal';
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[20px] p-4 sm:p-5 transition-transform duration-200 hover:-translate-y-0.5 flex flex-col justify-between min-h-[118px]',
        isTeal ? 'ashiato-glass-teal' : 'ashiato-glass-card',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p
          className={cn(
            'text-[11.5px] font-bold tracking-tight',
            isTeal ? 'text-white/90' : 'text-[var(--text-secondary)]',
          )}
        >
          {label}
        </p>
        {icon && (
          <div
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]',
              isTeal
                ? 'bg-white/15 text-white'
                : accent === 'danger'
                  ? 'bg-[var(--danger)]/12 text-[var(--danger)]'
                  : accent === 'lemon'
                    ? 'bg-[var(--warning)]/15 text-[var(--warning)]'
                    : 'bg-[var(--gd-inner)] text-[var(--text-primary)]',
            )}
          >
            {icon}
          </div>
        )}
      </div>

      <p
        className={cn(
          'mt-2 text-3xl sm:text-[34px] font-extrabold leading-none tracking-[-0.052em] tabular-nums',
          isTeal ? 'text-white' : 'text-[var(--text-primary)]',
        )}
      >
        {value}
      </p>

      {hint && (
        <p
          className={cn(
            'mt-2 text-[11px] font-semibold',
            isTeal ? 'text-[#e4f5ef]' : 'text-[var(--text-muted)]',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
