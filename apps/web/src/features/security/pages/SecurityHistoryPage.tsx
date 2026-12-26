// Web route: /security/history
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useScanHistory } from '@/hooks/useGatesyncApi';

type ScanRow = {
  id: number;
  visit_id: string;
  event_type: string;
  method: string;
  simulated: boolean;
  detail: string;
  created_at: string;
};

export function SecurityHistoryPage() {
  const { data: scans = [], isLoading, isError, refetch } = useScanHistory();

  const columns: Column<ScanRow>[] = [
    { key: 'visit', header: 'Visit ID', render: (r) => <span className="font-mono text-xs">{r.visit_id}</span> },
    { key: 'type', header: 'Event', render: (r) => <span className="font-mono text-xs">{r.event_type}</span> },
    {
      key: 'method',
      header: 'Method',
      render: (r) => (
        <StatusBadge
          label={`${r.method.toUpperCase()}${r.simulated ? ' (Sim)' : ''}`}
          tone={r.simulated ? 'pending' : 'info'}
        />
      ),
    },
    { key: 'detail', header: 'Detail', render: (r) => r.detail },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Scan History"
        description="Chronological log of QR and NFC credential verifications."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable columns={columns} data={scans} isLoading={isLoading} rowKey={(r) => String(r.id)} />
      )}
    </ApplicationShell>
  );
}
