// Web route: /admin
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Bot, Cpu, FlaskConical, Map, RotateCcw, ShieldAlert, Sparkles, Users } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { GlassCardBoard } from '@/components/ui/GlassCardBoard';
import { KPIStat } from '@/components/ui/KPIStat';
import { ChartCard } from '@/components/ui/ChartCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiRequest } from '@/lib/api';
import { useAlerts, useAssets, useOverviewAnalytics, useVisits } from '@/hooks/useGatesyncApi';

export function AdminOverviewPage() {
  const qc = useQueryClient();
  const [range, setRange] = useState<'today' | '7d' | '30d'>('7d');
  const { data: visits = [] } = useVisits('admin');
  const { data: assets = [] } = useAssets('admin');
  const { data: alerts = [] } = useAlerts('admin');
  const { data: analytics, isLoading, isError, refetch } = useOverviewAnalytics(range);

  const resetDemo = useMutation({
    mutationFn: () => apiRequest('/api/v1/admin/reset-demo', 'admin', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries(),
  });

  const activeVisitors = visits.filter((v) => v.status === 'Checked In').length;
  const pendingApprovals = visits.filter((v) => v.status === 'Pending').length;
  const availableAssets = assets.filter((a) => a.availability === 'Available').length;
  const availPct = assets.length > 0 ? Math.round((availableAssets / assets.length) * 100) : 0;

  return (
    <ApplicationShell>
      <PageHeader
        title="Executive Operations Overview"
        description="Unified campus visibility across visitor journeys, lab compliance, asset custody, and security anomalies."
        badge={<StatusBadge label="Live Backend" tone="valid" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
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
            <Button size="sm" variant="outline" disabled={resetDemo.isPending} onClick={() => resetDemo.mutate()}>
              <RotateCcw className="h-4 w-4" />
              {resetDemo.isPending ? 'Resetting...' : 'Reset Demo'}
            </Button>
            <Link to="/admin/briefing">
              <Button size="sm">
                <Sparkles className="h-4 w-4" />
                AI Morning Briefing
              </Button>
            </Link>
            <Link to="/admin/campus">
              <Button size="sm" variant="outline">
                <Map className="h-4 w-4" />
                Campus Twin
              </Button>
            </Link>
          </div>
        }
      />

      <GlassCardBoard
        boardId="admin-overview"
        items={[
          {
            id: 'kpi-visitors',
            label: 'Checked-In Visitors',
            colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
            element: <KPIStat label="Checked-In Visitors" value={activeVisitors} hint={`${pendingApprovals} pending host approval`} icon={<Users className="h-5 w-5" />} accent="teal" />,
          },
          {
            id: 'kpi-assets',
            label: 'Asset Availability',
            colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
            element: <KPIStat label="Asset Availability" value={`${availPct}%`} hint={`${availableAssets} of ${assets.length} ready`} icon={<Cpu className="h-5 w-5" />} accent="nile" />,
          },
          {
            id: 'kpi-visits',
            label: 'Tracked Visits',
            colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
            element: <KPIStat label="Tracked Visits" value={visits.length} hint="Active & recent records" icon={<FlaskConical className="h-5 w-5" />} accent="teal" />,
          },
          {
            id: 'kpi-alerts',
            label: 'Open Exceptions',
            colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
            element: <KPIStat label="Open Exceptions" value={alerts.length} hint="Deterministic rule engine" icon={<ShieldAlert className="h-5 w-5" />} accent="danger" />,
          },
          {
            id: 'chart-visitors',
            label: 'Visitor Registrations & Check-Ins',
            colSpanClass: 'col-span-12 lg:col-span-6',
            element: (
              <ChartCard
                title="Visitor Registrations & Check-Ins"
                description="Daily campus registration volume compared with verified gate check-ins."
                units="visits"
                dateRange={range}
                dataSource={analytics?.data_source ?? 'Loading...'}
                accessibleSummary="Line chart comparing daily visitor registrations against gate check-ins."
                isLoading={isLoading}
                isError={isError}
                onRetry={() => refetch()}
                drilldownTo="/admin/visitors"
                drilldownLabel="Visitor analytics"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics?.visitor_trends ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="registrations" name="Registrations" stroke="#247A70" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="checkins" name="Check-Ins" stroke="#314B5A" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            ),
          },
          {
            id: 'chart-alerts',
            label: 'Compliance Alerts & Resolution Time',
            colSpanClass: 'col-span-12 lg:col-span-6',
            element: (
              <ChartCard
                title="Compliance Alerts & Resolution Time"
                description="Alert volume alongside average resolution duration."
                units="alerts / mins"
                dateRange={range}
                dataSource={analytics?.data_source ?? 'Loading...'}
                accessibleSummary="Line chart tracking daily opened alerts, resolved alerts, and average resolution minutes."
                isLoading={isLoading}
                isError={isError}
                onRetry={() => refetch()}
                drilldownTo="/admin/alerts"
                drilldownLabel="Open alert log"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics?.alert_trends ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="opened" name="Opened" stroke="#B9574D" strokeWidth={2} />
                    <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#6F9F91" strokeWidth={2} />
                    <Line type="monotone" dataKey="avg_mins" name="Avg Resolution (m)" stroke="#B7833E" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            ),
          },
          {
            id: 'card-exceptions',
            label: 'Priority Exceptions & Alerts',
            colSpanClass: 'col-span-12 lg:col-span-7',
            element: (
              <Card className="h-full">
                <CardHeader>
                  <div>
                    <CardTitle>Priority Exceptions &amp; Alerts</CardTitle>
                    <CardDescription>Live backend alerts from gate &amp; asset rules</CardDescription>
                  </div>
                  <Link to="/admin/alerts">
                    <Button variant="ghost" size="sm">All Alerts</Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-3">
                  {alerts.slice(0, 3).map((a) => (
                    <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 p-3.5">
                      <div>
                        <p className="text-sm font-semibold">{a.title}</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{a.zone} · {a.explanation}</p>
                      </div>
                      <StatusBadge label={a.severity} tone={a.severity === 'Critical' || a.severity === 'High' ? 'danger' : 'warning'} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            ),
          },
          {
            id: 'card-advisory',
            label: 'Advisory Intelligence',
            colSpanClass: 'col-span-12 lg:col-span-5',
            element: (
              <Card className="h-full">
                <CardHeader>
                  <div>
                    <CardTitle>Advisory Intelligence</CardTitle>
                    <CardDescription>FreeLLMAPI with deterministic offline fallback</CardDescription>
                  </div>
                  <Bot className="h-5 w-5 text-[var(--accent-primary)]" />
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-[var(--text-secondary)]">
                  <p>
                    AI Morning Briefing and Compliance Copilot remain strictly advisory, citing verified
                    backend records and never modifying passes or policies automatically.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link to="/admin/copilot">
                      <Button size="sm" variant="outline">Open Compliance Copilot</Button>
                    </Link>
                    <Link to="/admin/policies">
                      <Button size="sm" variant="ghost">Policy Simulator</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ),
          },
        ]}
      />
    </ApplicationShell>
  );
}
