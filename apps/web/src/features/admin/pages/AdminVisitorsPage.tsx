// Web route: /admin/visitors
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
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
import { useOverviewAnalytics, useVisits } from '@/hooks/useGatesyncApi';
import type { ApiVisit } from '@/lib/api';

const PIE_COLORS = ['#247A70', '#314B5A', '#6F9F91', '#E8D98B'];

export function AdminVisitorsPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d');
  const { data: analytics, isLoading, isError, refetch } = useOverviewAnalytics(range);
  const { data: visits = [], isLoading: visitsLoading } = useVisits('admin');

  const columns: Column<ApiVisit>[] = [
    { key: 'id', header: 'Visit ID', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'visitor', header: 'Visitor', render: (r) => <span className="font-medium">{r.visitor_name}</span> },
    { key: 'host', header: 'Host', render: (r) => r.host_name },
    { key: 'zone', header: 'Zone', render: (r) => r.zone },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} tone={r.status === 'Checked In' || r.status === 'Approved' ? 'valid' : r.status === 'Pending' ? 'pending' : 'danger'} /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="Visitor Management &amp; Analytics"
        description="Purpose distribution, hourly gate check-in volume, and campus-wide visitor directory."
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
          title="Visit Purpose Distribution"
          description="Breakdown of campus visits by operational category."
          units="visits"
          dateRange={range}
          dataSource={analytics?.data_source ?? 'Loading...'}
          accessibleSummary="Donut chart showing proportion of Lab Research, Vendor/Maintenance, and Academic Review visits."
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={analytics?.purpose_distribution ?? []}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={3}
              >
                {(analytics?.purpose_distribution ?? []).map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Check-In Volume by Hour"
          description="Peak arrival windows at campus gates."
          units="check-ins"
          dateRange={range}
          dataSource={analytics?.data_source ?? 'Loading...'}
          accessibleSummary="Area chart highlighting peak check-in volume around 10:00 and 14:00."
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics?.hourly_checkins ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="hour" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="volume" name="Check-Ins" stroke="#247A70" fill="#9DBFC1" fillOpacity={0.45} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <DataTable columns={columns} data={visits} isLoading={visitsLoading} rowKey={(r) => r.id} />
    </ApplicationShell>
  );
}
