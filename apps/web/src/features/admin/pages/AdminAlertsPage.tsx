// Web route: /admin/alerts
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
  recommended_action: string;
};

export function AdminAlertsPage() {
  const { data: alerts = [], isLoading, isError, refetch } = useAlerts('admin');

  const columns: Column<AlertRow>[] = [
    { key: 'id', header: 'Alert ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'title', header: 'Alert', render: (r) => <span className="font-medium">{r.title}</span> },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'zone', header: 'Zone', render: (r) => r.zone },
    { key: 'sev', header: 'Severity', render: (r) => <StatusBadge label={r.severity} tone={r.severity === 'Critical' || r.severity === 'High' ? 'danger' : 'warning'} /> },
    { key: 'action', header: 'Recommended Action', render: (r) => <span className="text-xs text-[var(--text-secondary)]">{r.recommended_action}</span> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Alerts &amp; Exceptions"
        description="Explainable compliance rules across gates, labs, and equipment returns."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={alerts} isLoading={isLoading} rowKey={(r) => r.id} />
      )}
    </ApplicationShell>
  );
}
