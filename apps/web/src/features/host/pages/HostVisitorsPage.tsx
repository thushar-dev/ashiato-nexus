// Web route: /host/visitors
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useVisits } from '@/hooks/useGatesyncApi';
import type { ApiVisit } from '@/lib/api';

export function HostVisitorsPage() {
  const { data: visits = [], isLoading, isError, refetch } = useVisits('host');
  const active = visits.filter((v) => v.status === 'Checked In');

  const columns: Column<ApiVisit>[] = [
    { key: 'name', header: 'Visitor', render: (r) => <span className="font-medium">{r.visitor_name}</span> },
    { key: 'zone', header: 'Current Zone', render: (r) => r.zone },
    { key: 'asset', header: 'Assigned Equipment', render: (r) => r.assigned_asset_id ?? 'None' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} tone="valid" /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Active Visitors"
        description="Guests currently checked in under your host sponsorship."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={active} isLoading={isLoading} rowKey={(r) => r.id} />
      )}
    </ApplicationShell>
  );
}
