// Web route: /lab/equipment
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useAssets } from '@/hooks/useGatesyncApi';
import type { ApiAsset } from '@/lib/api';

export function LabEquipmentPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const { data: assets = [], isLoading, isError, refetch } = useAssets('lab');

  const filtered = assets.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.id.toLowerCase().includes(search.toLowerCase()) ||
      a.lab.toLowerCase().includes(search.toLowerCase()),
  );

  const columns: Column<ApiAsset>[] = [
    { key: 'id', header: 'Asset ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'name', header: 'Equipment', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'lab', header: 'Laboratory', render: (r) => r.lab },
    {
      key: 'availability',
      header: 'Availability',
      render: (r) => (
        <StatusBadge
          label={r.availability}
          tone={r.availability === 'Available' ? 'valid' : r.availability === 'Overdue' || r.availability === 'Maintenance' ? 'danger' : 'info'}
        />
      ),
    },
    {
      key: 'condition',
      header: 'Condition',
      render: (r) => (
        <StatusBadge
          label={r.condition}
          tone={r.condition === 'Good' ? 'approved' : r.condition === 'Fair' ? 'warning' : 'danger'}
        />
      ),
    },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Equipment Inventory"
        description="Searchable register of laboratory instruments with QR identity and custody status."
        actions={
          <input
            aria-label="Filter equipment"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, name, or lab..."
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs"
          />
        }
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          isLoading={isLoading}
          rowKey={(r) => r.id}
          onRowClick={(r) => navigate(`/lab/equipment/${r.id}`)}
        />
      )}
    </ApplicationShell>
  );
}
