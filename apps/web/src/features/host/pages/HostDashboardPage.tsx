// Web route: /host
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Inbox, Plus, Users } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { GlassCardBoard } from '@/components/ui/GlassCardBoard';
import { KPIStat } from '@/components/ui/KPIStat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useVisits } from '@/hooks/useGatesyncApi';

export function HostDashboardPage() {
  const { data: visits = [], isLoading, isError, refetch } = useVisits('host');
  const pending = visits.filter((v) => v.status === 'Pending');
  const active = visits.filter((v) => v.status === 'Checked In');

  return (
    <ApplicationShell>
      <PageHeader
        title="Host &amp; Faculty Dashboard"
        description="Review incoming visit requests, manage approved zones, and monitor your active campus guests."
        badge={<StatusBadge label="Dr. Vikram Kulkarni" tone="info" />}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/host/events">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                Create Event
              </Button>
            </Link>
            <Link to="/host/requests">
              <Button size="sm" variant="outline">Open Approval Inbox</Button>
            </Link>
          </div>
        }
      />

      {isLoading ? (
        <Skeleton className="h-56 w-full" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <GlassCardBoard
          boardId="host-dashboard"
          items={[
            {
              id: 'kpi-pending',
              label: 'Pending Approvals',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Pending Approvals" value={pending.length} hint="Requires host decision" icon={<Inbox className="h-5 w-5" />} accent="lemon" />,
            },
            {
              id: 'kpi-active',
              label: 'Active Guests',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Active Guests" value={active.length} hint="Currently checked in" icon={<Users className="h-5 w-5" />} accent="teal" />,
            },
            {
              id: 'kpi-total',
              label: 'Total Requests',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Total Requests" value={visits.length} hint="Assigned to you" icon={<Calendar className="h-5 w-5" />} accent="nile" />,
            },
            {
              id: 'kpi-turnaround',
              label: 'Avg Turnaround',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Avg Turnaround" value="14m" hint="Campus SLA target: 30m" icon={<Clock className="h-5 w-5" />} accent="teal" />,
            },
            {
              id: 'host-queue',
              label: 'Priority Approval Queue',
              colSpanClass: 'col-span-12',
              element: (
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Priority Approval Queue</CardTitle>
                      <CardDescription>Click any request to inspect purpose, lab scope, and approve or reject.</CardDescription>
                    </div>
                    <Link to="/host/requests">
                      <Button variant="ghost" size="sm">View all</Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {visits.slice(0, 4).map((visit) => (
                      <div
                        key={visit.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{visit.visitor_name}</span>
                            <span className="text-xs text-[var(--text-muted)]">· {visit.organization}</span>
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] mt-1">{visit.purpose} · {visit.zone}</p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <StatusBadge
                            label={visit.status}
                            tone={visit.status === 'Pending' ? 'pending' : visit.status === 'Rejected' || visit.status === 'Expired' ? 'danger' : 'valid'}
                          />
                          <Link to={`/host/requests/${visit.id}`}>
                            <Button size="sm" variant="outline">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Review
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ),
            },
          ]}
        />
      )}
    </ApplicationShell>
  );
}
