// Web route: /admin/audit
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useAuditEvents } from '@/hooks/useGatesyncApi';

export function AdminAuditPage() {
  const { data: audits = [], isLoading, isError, refetch } = useAuditEvents();

  return (
    <ApplicationShell>
      <PageHeader
        title="Audit Logs"
        description="Append-only UTC event trail of approvals, pass scans, inspections, and policy actions."
      />
      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <Card>
          <CardContent className="pt-5 space-y-2.5">
            {audits.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 font-mono text-xs text-[var(--text-secondary)]"
              >
                <span className="text-[var(--text-primary)] font-semibold">
                  {item.created_at} · {item.action}
                </span>{' '}
                · {item.entity_type}:{item.entity_id} ({item.actor_role}) — {item.detail}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </ApplicationShell>
  );
}
