// Web route: /admin/labs
import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { KPIStat } from '@/components/ui/KPIStat';
import { ChartCard } from '@/components/ui/ChartCard';
import { useLabAnalytics } from '@/hooks/useGatesyncApi';

export function AdminLabsPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d');
  const { data: analytics, isLoading, isError, refetch } = useLabAnalytics(range);

  return (
    <ApplicationShell>
      <PageHeader
        title="Laboratory Compliance Analytics"
        description="Occupancy trends, safety checklist completion rates, and zone readiness."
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
        <KPIStat label="Active Laboratories" value={4} hint="Mechatronics, Embedded, Power, Cleanroom" accent="teal" />
        <KPIStat label="Checklist Completion" value={`${analytics?.overall_checklist_pct ?? 0}%`} hint="Live DB ratio" accent="nile" />
        <KPIStat label="Peak Occupancy" value="78%" hint="15:00 IST baseline" accent="lemon" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard
          title="Laboratory Occupancy Over Time"
          description="Aggregate bench utilization across campus laboratories."
          units="% capacity"
          dateRange={range}
          dataSource={analytics?.data_source ?? 'Loading...'}
          accessibleSummary="Area chart showing laboratory occupancy peaking at 78% around 15:00."
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          drilldownTo="/lab"
          drilldownLabel="Lab overview"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics?.occupancy_over_time ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="slot" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
              <Tooltip />
              <Area type="monotone" dataKey="occupancy_pct" name="Occupancy %" stroke="#314B5A" fill="#9DBFC1" fillOpacity={0.5} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Checklist Completion Rate by Lab"
          description="Safety protocol acknowledgements prior to equipment checkout."
          units="%"
          dateRange={range}
          dataSource={analytics?.data_source ?? 'Loading...'}
          accessibleSummary="Bar chart comparing safety checklist completion rates across the four laboratories."
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          drilldownTo="/lab/checklists"
          drilldownLabel="Checklist templates"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics?.checklist_by_lab ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="lab" stroke="var(--text-muted)" fontSize={11} />
              <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="completion_pct" name="Completion %" fill="#6F9F91" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </ApplicationShell>
  );
}
