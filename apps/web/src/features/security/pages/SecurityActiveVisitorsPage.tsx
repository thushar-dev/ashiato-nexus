// Web route: /security/active-visitors
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useVisits } from '@/hooks/useGatesyncApi';
import type { ApiVisit } from '@/lib/api';

export function SecurityActiveVisitorsPage() {
  const { data: visits = [], isLoading, isError, refetch } = useVisits('security');
  const active = visits.filter((v) => v.status === 'Checked In');

  const columns: Column<ApiVisit>[] = [
    { key: 'token', header: 'Pass Token', render: (r) => <span className="font-mono text-xs">{r.pass_token ?? '—'}</span> },
    { key: 'visitor', header: 'Visitor', render: (r) => <span className="font-medium">{r.visitor_name}</span> },
    { key: 'zone', header: 'Authorized Zone', render: (r) => r.zone },
    { key: 'window', header: 'Validity Window', render: (r) => r.scheduled_window },
    { key: 'status', header: 'Gate State', render: (r) => <StatusBadge label={r.status} tone="valid" /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Active Visitors on Campus"
        description="Visitors currently checked in across campus gates and laboratory zones."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={active} isLoading={isLoading} rowKey={(r) => r.id} />
      )}
    </ApplicationShell>
  );
}
