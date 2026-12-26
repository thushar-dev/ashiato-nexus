// Web route: /host/requests
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/States';
import { useVisits } from '@/hooks/useGatesyncApi';
import type { ApiVisit } from '@/lib/api';

export function HostRequestsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Approved'>('All');
  const { data: visits = [], isLoading, isError, refetch } = useVisits('host');

  const rows = visits.filter((v) => (filter === 'All' ? true : v.status === filter));

  const columns: Column<ApiVisit>[] = [
    { key: 'id', header: 'Request ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'visitor', header: 'Visitor', render: (r) => <span className="font-medium">{r.visitor_name}</span> },
    { key: 'org', header: 'Organization', render: (r) => r.organization },
    { key: 'zone', header: 'Requested Zone', render: (r) => r.zone },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge
          label={r.status}
          tone={r.status === 'Pending' ? 'pending' : r.status === 'Approved' || r.status === 'Checked In' ? 'valid' : 'danger'}
        />
      ),
    },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Approval Inbox"
        description="Filter and review campus visit requests assigned to you."
        actions={
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {(['All', 'Pending', 'Approved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                  filter === tab
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      />
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          isLoading={isLoading}
          rowKey={(r) => r.id}
          onRowClick={(r) => navigate(`/host/requests/${r.id}`)}
        />
      )}
    </ApplicationShell>
  );
}
