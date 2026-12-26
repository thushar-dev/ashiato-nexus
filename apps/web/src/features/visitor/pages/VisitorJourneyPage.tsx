// Web route: /visitor/journey/:id?
import { useVisitorSession } from '@/lib/visitorSession';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, XCircle } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatEventTypeLabel } from '@/lib/displayPolicy';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useVisitDetail } from '@/hooks/useGatesyncApi';

export function VisitorJourneyPage() {
  const { id: paramId } = useParams();
  const session = useVisitorSession();
  const id = paramId || session?.visitId || '';
  const { data: visit, isLoading, isError, refetch } = useVisitDetail(id, 'visitor');

  return (
    <ApplicationShell>
      <PageHeader
        title={`NextStep Journey · ${id}`}
        description="State-driven visit timeline derived from verified backend events."
        badge={visit ? <StatusBadge label={visit.status} tone="info" /> : undefined}
        actions={
          <Link to={`/visitor/pass/${id}`}>
            <Button variant="outline" size="sm">
              Open Digital Passport
            </Button>
          </Link>
        }
      />

      {!id ? <p>No visit selected. Register a visit or select one from Visitor History.</p> : isLoading ? (
        <Skeleton className="h-72 max-w-3xl" />
      ) : isError || !visit ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Visit Milestones</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3.5">
                {visit.next_steps.map((step, idx) => (
                  <li
                    key={step.key}
                    className="flex items-start gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5"
                  >
                    <div className="mt-0.5">
                      {step.state === 'done' && (
                        <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)]" />
                      )}
                      {step.state === 'current' && (
                        <Clock className="h-5 w-5 text-[var(--warning)]" />
                      )}
                      {step.state === 'blocked' && (
                        <XCircle className="h-5 w-5 text-[var(--danger)]" />
                      )}
                      {step.state === 'upcoming' && (
                        <Circle className="h-5 w-5 text-[var(--text-muted)]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">
                          {idx + 1}. {step.title}
                        </span>
                        <StatusBadge
                          label={
                            step.state === 'done'
                              ? 'Completed'
                              : step.state === 'current'
                                ? 'Action Required'
                                : step.state === 'blocked'
                                  ? 'Blocked'
                                  : 'Upcoming'
                          }
                          tone={
                            step.state === 'done'
                              ? 'valid'
                              : step.state === 'current'
                                ? 'warning'
                                : step.state === 'blocked'
                                  ? 'danger'
                                  : 'neutral'
                          }
                        />
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Recorded Event Log</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {visit.events.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs"
                >
                  <p className="font-semibold text-[var(--text-primary)]">{formatEventTypeLabel(ev.event_type)}</p>
                  <p className="text-[var(--text-secondary)] mt-0.5">{ev.detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </ApplicationShell>
  );
}
