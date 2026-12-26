// Web route: /lab/returns
import { useNavigate } from 'react-router-dom';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useAssets } from '@/hooks/useGatesyncApi';
import type { ApiAsset } from '@/lib/api';

export function LabReturnsPage() {
  const navigate = useNavigate();
  const { data: assets = [], isLoading, isError, refetch } = useAssets('lab');
  const pendingReturns = assets.filter(
    (a) => a.availability === 'Checked Out' || a.availability === 'Overdue',
  );

  const columns: Column<ApiAsset>[] = [
    { key: 'id', header: 'Asset ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'name', header: 'Equipment', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'lab', header: 'Lab', render: (r) => r.lab },
    {
      key: 'availability',
      header: 'Return Status',
      render: (r) => (
        <StatusBadge label={r.availability} tone={r.availability === 'Overdue' ? 'danger' : 'info'} />
      ),
    },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Return Queue"
        description="Select an item to perform its after-return condition inspection."
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={pendingReturns}
          isLoading={isLoading}
          rowKey={(r) => r.id}
          onRowClick={(r) => navigate(`/lab/inspections/${r.id}`)}
        />
      )}
    </ApplicationShell>
  );
}
