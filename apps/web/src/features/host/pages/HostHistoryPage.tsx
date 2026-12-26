// Web route: /host/history
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useVisits } from '@/hooks/useGatesyncApi';
import type { ApiVisit } from '@/lib/api';

export function HostHistoryPage() {
  const { data: visits = [], isLoading, isError, refetch } = useVisits('host');

  const columns: Column<ApiVisit>[] = [
    { key: 'id', header: 'Visit ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'visitor', header: 'Visitor', render: (r) => <span className="font-medium">{r.visitor_name}</span> },
    { key: 'purpose', header: 'Purpose', render: (r) => r.purpose },
    { key: 'window', header: 'Window', render: (r) => r.scheduled_window },
    { key: 'status', header: 'Outcome', render: (r) => <StatusBadge label={r.status} tone={r.status === 'Checked In' || r.status === 'Approved' ? 'valid' : r.status === 'Pending' ? 'pending' : 'neutral'} /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Host Visit History"
        description="Completed, expired, and historical visits sponsored by your department."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={visits} isLoading={isLoading} rowKey={(r) => r.id} />
      )}
    </ApplicationShell>
  );
}
