// Web route: /security
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ScanLine, ShieldCheck, Users } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { GlassCardBoard } from '@/components/ui/GlassCardBoard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useAlerts, useVisits } from '@/hooks/useGatesyncApi';

export function SecurityDashboardPage() {
  const { data: visits = [], isLoading: visitsLoading, isError: visitsErr, refetch: refetchVisits } = useVisits('security');
  const { data: alerts = [], isLoading: alertsLoading, isError: alertsErr, refetch: refetchAlerts } = useAlerts('security');

  const checkedInCount = visits.filter((v) => v.status === 'Checked In').length;
  const approvedCount = visits.filter((v) => v.status === 'Approved').length;

  return (
    <ApplicationShell>
      <PageHeader
        title="Gate Control Workspace"
        description="Fast credential verification, active perimeter headcount, and anomaly triage."
        badge={<StatusBadge label="North Gate · Lane 1-2" tone="valid" />}
        actions={
          <Link to="/security/scan">
            <Button size="lg">
              <ScanLine className="h-4 w-4" />
              Open QR / NFC Scanner
            </Button>
          </Link>
        }
      />

      {visitsErr || alertsErr ? (
        <ErrorState
          title="Unable to reach gate verification service"
          description="Verify the backend API is running and retry."
          onRetry={() => {
            void refetchVisits();
            void refetchAlerts();
          }}
        />
      ) : (
        <GlassCardBoard
          boardId="security-dashboard"
          items={[
            {
              id: 'security-perimeter',
              label: 'Live Perimeter Status',
              colSpanClass: 'col-span-12 lg:col-span-5',
              element: (
                <Card className="h-full bg-[var(--deep-blue)]/90 text-[#FCFBF7] border-white/15">
                  <CardContent className="pt-6 space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#9DBFC1]">
                        Live Perimeter Status
                      </span>
                      <ShieldCheck className="h-5 w-5 text-[#E8D98B]" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-1">
                      <div className="rounded-xl bg-white/8 p-4">
                        <p className="text-xs text-[#9DBFC1]">On Campus</p>
                        <p className="text-3xl font-bold tabular-nums mt-1">
                          {visitsLoading ? '—' : checkedInCount}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white/8 p-4">
                        <p className="text-xs text-[#9DBFC1]">Expected Arrivals</p>
                        <p className="text-3xl font-bold tabular-nums mt-1">
                          {visitsLoading ? '—' : approvedCount}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <Link to="/security/scan" className="flex-1">
                        <Button className="w-full">
                          <ScanLine className="h-4 w-4" />
                          Scan Pass
                        </Button>
                      </Link>
                      <Link to="/security/active-visitors">
                        <Button
                          variant="ghost"
                          className="border border-white/25 text-[#FCFBF7] hover:bg-white/10 hover:text-white"
                        >
                          <Users className="h-4 w-4" />
                          Headcount
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ),
            },
            {
              id: 'security-alerts',
              label: 'Gate Exceptions & Anomaly Alerts',
              colSpanClass: 'col-span-12 lg:col-span-7',
              element: (
                <Card className="h-full">
                  <CardHeader>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-[var(--danger)]" />
                        Gate Exceptions &amp; Anomaly Alerts
                      </CardTitle>
                      <CardDescription>Deterministic rule-engine detections requiring officer review</CardDescription>
                    </div>
                    <Link to="/security/incidents">
                      <Button variant="ghost" size="sm">
                        All Incidents
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {alertsLoading ? (
                      <Skeleton className="h-36 w-full" />
                    ) : (
                      alerts.slice(0, 3).map((alert) => (
                        <div
                          key={alert.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 p-3.5"
                        >
                          <div>
                            <p className="text-sm font-semibold">{alert.title}</p>
                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                              {alert.zone} · {alert.explanation}
                            </p>
                          </div>
                          <StatusBadge
                            label={alert.severity}
                            tone={alert.severity === 'High' || alert.severity === 'Critical' ? 'danger' : 'warning'}
                          />
                        </div>
                      ))
                    )}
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
