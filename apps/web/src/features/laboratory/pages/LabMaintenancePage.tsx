// Web route: /lab/maintenance
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useMaintenanceQueue } from '@/hooks/useGatesyncApi';

type TicketRow = {
  id: string;
  asset_id: string;
  priority: string;
  status: string;
  summary: string;
  created_at: string;
};

export function LabMaintenancePage() {
  const { data: tickets = [], isLoading, isError, refetch } = useMaintenanceQueue();

  const columns: Column<TicketRow>[] = [
    { key: 'id', header: 'Ticket', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'asset', header: 'Asset ID', render: (r) => <span className="font-mono text-xs">{r.asset_id}</span> },
    { key: 'summary', header: 'Summary', render: (r) => <span className="font-medium">{r.summary}</span> },
    { key: 'priority', header: 'Priority', render: (r) => <StatusBadge label={r.priority} tone="danger" /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} tone="pending" /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Maintenance Queue"
        description="Items flagged during return inspections awaiting technician servicing."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={tickets} isLoading={isLoading} rowKey={(r) => r.id} />
      )}
    </ApplicationShell>
  );
}
