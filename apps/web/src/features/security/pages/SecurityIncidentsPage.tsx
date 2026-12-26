// Web route: /security/incidents
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useAlerts } from '@/hooks/useGatesyncApi';

type AlertRow = {
  id: string;
  title: string;
  category: string;
  severity: string;
  zone: string;
  status: string;
  explanation: string;
  created_at: string;
};

export function SecurityIncidentsPage() {
  const { data: alerts = [], isLoading, isError, refetch } = useAlerts('security');

  const columns: Column<AlertRow>[] = [
    { key: 'id', header: 'Alert ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'title', header: 'Incident / Exception', render: (r) => <span className="font-medium">{r.title}</span> },
    { key: 'zone', header: 'Zone', render: (r) => r.zone },
    { key: 'explanation', header: 'Explanation', render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.explanation}</span> },
    {
      key: 'sev',
      header: 'Severity',
      render: (r) => (
        <StatusBadge
          label={r.severity}
          tone={r.severity === 'Critical' || r.severity === 'High' ? 'danger' : 'warning'}
        />
      ),
    },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Incidents &amp; Exceptions"
        description="Deterministic anomaly alerts from expired, revoked, and invalid credential attempts."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={alerts} isLoading={isLoading} rowKey={(r) => r.id} />
      )}
    </ApplicationShell>
  );
}
