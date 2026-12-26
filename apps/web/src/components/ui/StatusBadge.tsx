// Used by AdminAlertsPage.tsx, AdminAssetsPage.tsx, AdminAttendancePage.tsx and other modules.
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StatusTone } from '@/types/gatesync';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  className?: string;
}

const toneStyles: Record<StatusTone, string> = {
  valid:
    'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] border-[var(--accent-primary)]/25',
  approved:
    'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] border-[var(--accent-primary)]/25',
  pending:
    'bg-[var(--warning)]/12 text-[var(--warning)] border-[var(--warning)]/25',
  warning:
    'bg-[var(--warning)]/12 text-[var(--warning)] border-[var(--warning)]/25',
  danger:
    'bg-[var(--danger)]/12 text-[var(--danger)] border-[var(--danger)]/25',
  neutral:
    'bg-[var(--gd-inner)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  info:
    'bg-[var(--gd-inner)] text-[var(--text-primary)] border-[var(--border-subtle)]',
};

const toneIcon = {
  valid: CheckCircle2,
  approved: CheckCircle2,
  pending: Clock,
  warning: AlertCircle,
  danger: XCircle,
  neutral: Info,
  info: ShieldAlert,
};

export function StatusBadge({ label, tone = 'neutral', className }: StatusBadgeProps) {
  const Icon = toneIcon[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        toneStyles[tone],
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
