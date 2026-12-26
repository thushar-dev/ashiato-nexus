// Used by ChartCard.tsx, DataTable.tsx, AdminAlertsPage.tsx and other modules.
import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/utils';

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center',
        className,
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--text-muted)]">
        <Inbox className="h-5 w-5" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
      <p className="mt-1 max-w-md text-xs text-[var(--text-muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load section',
  description = 'A connection or validation error occurred. You can retry or switch to preview mode.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-[var(--danger)]/35 bg-[var(--danger)]/8 px-6 py-10 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--danger)]/15 text-[var(--danger)]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h4 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{title}</h4>
      <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton-shimmer rounded-xl', className)} aria-hidden="true" />;
}
