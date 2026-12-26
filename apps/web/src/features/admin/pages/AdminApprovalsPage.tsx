// Web route: /admin/approvals
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { KPIStat } from '@/components/ui/KPIStat';
import { ChartCard } from '@/components/ui/ChartCard';
import { useOverviewAnalytics } from '@/hooks/useGatesyncApi';

export function AdminApprovalsPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d');
  const { data: analytics, isLoading, isError, refetch } = useOverviewAnalytics(range);

  return (
    <ApplicationShell>
      <PageHeader
        title="Approval Analytics"
        description="Host approval turnaround times, pending bottlenecks, and SLA performance."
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <KPIStat label="Median Approval Time" value="14m" hint="Campus SLA target: 30m" accent="teal" />
        <KPIStat label="Approval Rate" value="91%" hint="Seeded baseline" accent="nile" />
        <KPIStat label="Within 30-Min SLA" value="80%" hint="Host turnaround" accent="lemon" />
      </div>

      <ChartCard
        title="Host Approval Turnaround Distribution"
        description="Time elapsed from visitor registration submission to host decision."
        units="requests"
        dateRange={range}
        dataSource={analytics?.data_source ?? 'Loading...'}
        accessibleSummary="Bar chart showing most approvals complete within 10 to 30 minutes."
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        drilldownTo="/host/requests"
        drilldownLabel="Open approval inbox"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics?.approval_turnaround ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey="bucket" stroke="var(--text-muted)" fontSize={12} />
            <YAxis stroke="var(--text-muted)" fontSize={12} />
            <Tooltip />
            <Bar dataKey="count" name="Requests" fill="#247A70" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </ApplicationShell>
  );
}
