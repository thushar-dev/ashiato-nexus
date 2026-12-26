// Web route: /admin/assets
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { ChartCard } from '@/components/ui/ChartCard';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAssetAnalytics, useAssets } from '@/hooks/useGatesyncApi';
import type { ApiAsset } from '@/lib/api';

export function AdminAssetsPage() {
  const navigate = useNavigate();
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d');
  const { data: analytics, isLoading, isError, refetch } = useAssetAnalytics(range);
  const { data: assets = [], isLoading: assetsLoading } = useAssets('admin');

  const columns: Column<ApiAsset>[] = [
    { key: 'id', header: 'Asset ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'category', header: 'Category', render: (r) => r.category },
    { key: 'avail', header: 'Availability', render: (r) => <StatusBadge label={r.availability} tone={r.availability === 'Available' ? 'valid' : 'warning'} /> },
    { key: 'cond', header: 'Condition', render: (r) => <StatusBadge label={r.condition} tone={r.condition === 'Good' ? 'approved' : 'danger'} /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Asset Analytics &amp; Inventory"
        description="Availability by category, utilization trends, condition outcomes, and maintenance backlog."
        actions={
          <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {(['today', '7d', '30d'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  range === r ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <ChartCard
          title="Asset Availability by Category"
          description="Stacked breakdown of available, checked-out, and maintenance items."
          units="assets"
          dateRange={range}
          dataSource={analytics?.data_source ?? 'Loading...'}
          accessibleSummary="Stacked bar chart showing asset availability across Optical, Test, Diagnostics, and Robotics categories."
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          drilldownTo="/lab/equipment"
          drilldownLabel="Lab inventory"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics?.availability_by_category ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="category" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="available" name="Available" stackId="a" fill="#6F9F91" />
              <Bar dataKey="checked_out" name="Checked Out" stackId="a" fill="#314B5A" />
              <Bar dataKey="maintenance" name="Maintenance / Overdue" stackId="a" fill="#B9574D" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Asset Utilization Trend"
          description="Percentage of tracked laboratory equipment actively deployed."
          units="%"
          dateRange={range}
          dataSource={analytics?.data_source ?? 'Loading...'}
          accessibleSummary="Line chart showing daily equipment utilization percentage."
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          drilldownTo="/lab/maintenance"
          drilldownLabel="Maintenance queue"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics?.utilization_trend ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="utilization_pct" name="Utilization %" stroke="#247A70" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <DataTable
        columns={columns}
        data={assets}
        isLoading={assetsLoading}
        rowKey={(r) => r.id}
        onRowClick={(r) => navigate(`/lab/equipment/${r.id}`)}
      />
    </ApplicationShell>
  );
}
