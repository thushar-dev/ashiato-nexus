// Web route: /lab/activity
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuditEvents } from '@/hooks/useGatesyncApi';

export function LabActivityPage() {
  const { data: events = [], isLoading, error } = useAuditEvents();

  return (
    <ApplicationShell>
      <PageHeader
        title="Lab Activity &amp; Audit History"
        description="Chronological equipment movements, inspections, maintenance tickets, and checklist acknowledgements."
      />
      <Card className="max-w-4xl">
        <CardHeader>
          <CardTitle className="text-base">Persisted Audit Trail</CardTitle>
          <CardDescription>Live records from backend equipment, inspection, and checklist operations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading lab activity...</p>}
          {error && (
            <p className="text-sm text-red-400">
              Failed to load lab activity: {error instanceof Error ? error.message : 'Unknown error'}
            </p>
          )}
          {events.map((ev) => (
            <div
              key={ev.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StatusBadge label={ev.action} tone="info" />
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    {ev.entity_type}:{ev.entity_id}
                  </span>
                </div>
                <p className="text-[var(--text-primary)]">{ev.detail}</p>
              </div>
              <div className="text-xs text-[var(--text-muted)] sm:text-right shrink-0">
                <p>{ev.actor_id} ({ev.actor_role})</p>
                <p className="font-mono">{new Date(ev.created_at).toLocaleString()}</p>
              </div>
            </div>
          ))}
          {!isLoading && events.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">No audit events recorded yet.</p>
          )}
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
