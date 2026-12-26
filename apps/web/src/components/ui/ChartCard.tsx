// Used by AdminApprovalsPage.tsx, AdminAssetsPage.tsx, AdminLabsPage.tsx and other modules.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/States';

interface ChartCardProps {
  title: string;
  description: string;
  units: string;
  dateRange: string;
  dataSource: string;
  accessibleSummary: string;
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  onRetry?: () => void;
  drilldownTo?: string;
  drilldownLabel?: string;
  children: React.ReactNode;
}

export function ChartCard({
  title,
  description,
  units,
  dateRange,
  dataSource,
  accessibleSummary,
  isLoading = false,
  isError = false,
  isEmpty = false,
  onRetry,
  drilldownTo,
  drilldownLabel = 'View source records',
  children,
}: ChartCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            {dateRange.toUpperCase()} · {units}
          </span>
          {drilldownTo && (
            <Link
              to={drilldownTo}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
            >
              {drilldownLabel}
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between gap-3">
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : isError ? (
          <ErrorState onRetry={onRetry} />
        ) : isEmpty ? (
          <EmptyState title="No chart data" description="No events recorded for the selected range." />
        ) : (
          <div className="h-56 w-full">{children}</div>
        )}

        <div className="border-t border-[var(--border-subtle)] pt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[var(--text-muted)]">
          <span>{accessibleSummary}</span>
          <span className="font-mono shrink-0">Source: {dataSource}</span>
        </div>
      </CardContent>
    </Card>
  );
}
