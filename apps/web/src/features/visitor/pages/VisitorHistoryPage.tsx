// Web route: /visitor/history
import { getVisitorSession, setVisitorSession } from '@/lib/visitorSession';
import { useNavigate } from 'react-router-dom';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useVisits } from '@/hooks/useGatesyncApi';
import type { ApiVisit } from '@/lib/api';

export function VisitorHistoryPage() {
  const navigate = useNavigate();
  const { data: visits = [], isLoading, isError, refetch } = useVisits('visitor');

  const columns: Column<ApiVisit>[] = [
    { key: 'purpose', header: 'Purpose', render: (r) => <span className="font-medium">{r.purpose}</span> },
    { key: 'zone', header: 'Zone', render: (r) => r.zone },
    { key: 'host', header: 'Host', render: (r) => r.host_name },
    { key: 'window', header: 'Window', render: (r) => r.scheduled_window },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge
          label={r.status}
          tone={r.status === 'Checked In' || r.status === 'Approved' ? 'valid' : r.status === 'Pending' ? 'pending' : 'danger'}
        />
      ),
    },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Visit History"
        description="Past and active campus appointments associated with your visitor profile."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={visits}
          isLoading={isLoading}
          rowKey={(r) => r.id}
          onRowClick={(r) => { const session = getVisitorSession(); if (session) setVisitorSession({ ...session, visitId: r.id }); navigate(`/visitor/pass/${r.id}`); }}
        />
      )}
    </ApplicationShell>
  );
}
