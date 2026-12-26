// Web route: /visitor
import { useVisitorSession } from '@/lib/visitorSession';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, ClipboardCheck, Clock, QrCode, Route, UserPlus, XCircle } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { GlassCardBoard } from '@/components/ui/GlassCardBoard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useVisitDetail, useVisits } from '@/hooks/useGatesyncApi';
import { useLocale } from '@/contexts/LocaleContext';

export function VisitorHomePage() {
  const { t } = useLocale();
  const { data: visits, isLoading, isError, refetch } = useVisits('visitor');
  const session = useVisitorSession();
  const activeVisit = visits?.find(v => v.id === session?.visitId);
  const { data: visitDetail } = useVisitDetail(activeVisit?.id ?? '', 'visitor');

  return (
    <ApplicationShell>
      <PageHeader
        title={session ? `${t.welcomeTitle.split(',')[0]}, ${session.user.name}` : 'Welcome'}
        description={t.welcomeDesc}
        badge={<StatusBadge label="Live Backend" tone="valid" />}
        actions={
          <Link to="/visitor/register">
            <Button>
              <UserPlus className="h-4 w-4" />
              {t.newRegBtn}
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Skeleton className="h-56 lg:col-span-7" />
          <Skeleton className="h-56 lg:col-span-5" />
        </div>
      ) : !activeVisit && !isError ? <p>No active visit. Register a visit or select one from Visitor History.</p> : isError || !activeVisit ? (
        <ErrorState
          title="Unable to load visitor summary"
          description="Ensure the FastAPI backend is running on port 8000."
          onRetry={() => refetch()}
        />
      ) : (
        <GlassCardBoard
          boardId="visitor-home"
          items={[
            {
              id: 'visitor-latest',
              label: 'Latest Visit',
              colSpanClass: 'col-span-12 lg:col-span-7',
              element: (
                <Card className="h-full">
                  <CardHeader>
                    <div>
                      <CardTitle>Latest Visit</CardTitle>
                      <CardDescription>{activeVisit.purpose}</CardDescription>
                    </div>
                    <StatusBadge
                      label={activeVisit.status}
                      tone={
                        activeVisit.status === 'Checked In' || activeVisit.status === 'Approved'
                          ? 'valid'
                          : activeVisit.status === 'Pending'
                            ? 'pending'
                            : 'danger'
                      }
                    />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl bg-[var(--bg-page)]/70 p-3 border border-[var(--border-subtle)]">
                        <p className="text-xs text-[var(--text-muted)]">Host &amp; Department</p>
                        <p className="font-medium mt-0.5">{activeVisit.host_name}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{activeVisit.host_department}</p>
                      </div>
                      <div className="rounded-xl bg-[var(--bg-page)]/70 p-3 border border-[var(--border-subtle)]">
                        <p className="text-xs text-[var(--text-muted)]">Authorized Zone &amp; Window</p>
                        <p className="font-medium mt-0.5">{activeVisit.zone}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{activeVisit.scheduled_window}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <Link to={`/visitor/pass/${activeVisit.id}`}>
                        <Button size="sm">
                          <QrCode className="h-4 w-4" />
                          Open Digital Passport
                        </Button>
                      </Link>
                      <Link to={`/visitor/journey/${activeVisit.id}`}>
                        <Button size="sm" variant="outline">
                          <Route className="h-4 w-4" />
                          View NextStep Journey
                        </Button>
                      </Link>
                      <Link to={`/visitor/checklist/${activeVisit.id}`}>
                        <Button size="sm" variant="ghost">
                          <ClipboardCheck className="h-4 w-4" />
                          Lab Checklist
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ),
            },
            {
              id: 'visitor-nextstep',
              label: 'NextStep Status',
              colSpanClass: 'col-span-12 lg:col-span-5',
              element: (
                <Card className="h-full">
                  <CardHeader>
                    <div>
                      <CardTitle>NextStep Status</CardTitle>
                      <CardDescription>Computed from verified backend events</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                        Current Visit State
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                        {activeVisit.status === 'Pending'
                          ? 'Awaiting host approval before QR pass is issued'
                          : activeVisit.status === 'Approved'
                            ? 'Present your Digital Passport at the campus gate'
                            : activeVisit.assigned_asset_id
                              ? `Return assigned equipment (${activeVisit.assigned_asset_id}) before check-out`
                              : 'Proceed with your scheduled campus activity'}
                      </p>
                    </div>
                    {visitDetail?.next_steps && (
                      <ol className="space-y-2">
                        {visitDetail.next_steps.map((step, idx) => (
                          <li
                            key={step.key}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/60 px-3 py-2 text-xs"
                          >
                            <span className="flex items-center gap-2 font-medium truncate">
                              {step.state === 'done' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />}
                              {step.state === 'current' && <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--warning)]" />}
                              {step.state === 'blocked' && <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--danger)]" />}
                              {step.state === 'upcoming' && <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />}
                              <span className="truncate">{idx + 1}. {step.title}</span>
                            </span>
                            <span className="text-[11px] text-[var(--text-muted)] shrink-0 capitalize">
                              {step.state === 'done' ? 'Done' : step.state === 'current' ? 'Active' : step.state}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                    <Link
                      to={`/visitor/journey/${activeVisit.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      Inspect full journey timeline
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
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
