// Web route: /visitor/nextstep
import { useVisitorSession } from '@/lib/visitorSession';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, MapPin } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiRequest, type ApiAttendeeJourney, type ApiEvent } from '@/lib/api';

export function VisitorNextStepPage() {
  const { data: events = [] } = useQuery({
    queryKey: ['events', 'visitor'],
    queryFn: () => apiRequest<ApiEvent[]>('/api/v1/events', 'visitor'),
  });

  const session = useVisitorSession();
  const [params] = useSearchParams();
  const registrationId = params.get('registration') || session?.registrationId;
  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', 'visitor', session?.user.id],
    enabled: Boolean(session),
    queryFn: () => apiRequest<{ id: string; attendee_id: string | null; event_id: string }[]>('/api/v1/registrations', 'visitor'),
    refetchInterval: 5000,
  });
  const registration = registrations.find(r => r.id === registrationId);
  const storedAttendeeId = registration?.attendee_id;
  const { data: journey, isLoading, error } = useQuery({
    queryKey: ['attendee-journey', storedAttendeeId, 'visitor', session?.user.id],
    enabled: Boolean(storedAttendeeId),
    queryFn: () => apiRequest<ApiAttendeeJourney>(`/api/v1/attendees/${storedAttendeeId}/journey`, 'visitor'),
    refetchInterval: 5000,
  });

  const activeEvent = events.find(e => e.id === journey?.attendee.event_id);
  const checkpoints = activeEvent?.checkpoints ?? [];
  const recordByCp = new Map((journey?.records ?? []).map((r) => [r.checkpoint_id, r]));

  return (
    <ApplicationShell>
      <PageHeader
        title="NextStep Event Journey"
        description="Live stage-by-stage checkpoint progress updated automatically from backend scans."
        badge={<StatusBadge label={journey?.journey_status ?? (registration ? 'Pending Approval' : 'Not Registered')} tone="info" />}
      />

      {error && <p role="alert">{error.message}</p>}
      {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading NextStep journey...</p>}
      {!storedAttendeeId && !isLoading && (
        <Card className="max-w-xl">
          <CardContent className="pt-5 text-sm text-[var(--text-secondary)]">
            {registration ? 'Your event registration is awaiting approval. Your journey will appear when a pass is issued.' : 'No active event registration found for the current visitor. Register for an event on Campus Events to start your NextStep Journey.'}
          </CardContent>
        </Card>
      )}

      {journey && activeEvent && (
        <div className="space-y-6 max-w-3xl">
          <Card>
            <CardHeader>
              <div>
                <CardTitle className="text-base">{activeEvent.name}</CardTitle>
                <CardDescription>
                  Attendee: {journey.attendee.full_name} · Pass:{' '}
                  <span className="font-mono">{journey.attendee.pass_token}</span>
                </CardDescription>
              </div>
              <StatusBadge
                label={journey.attendee.pass_status}
                tone={journey.attendee.pass_status === 'Active' ? 'valid' : 'danger'}
              />
            </CardHeader>
            <CardContent className="text-xs text-[var(--text-secondary)] flex flex-wrap gap-4">
              <span>Completed stages: {journey.records.length} / {checkpoints.length}</span>
              <span>Last verified: {journey.last_checkpoint_name ?? 'None yet'}</span>
              {journey.missed_mandatory_checkpoints.length > 0 && (
                <span className="text-amber-400">
                  Remaining mandatory: {journey.missed_mandatory_checkpoints.join(', ')}
                </span>
              )}
            </CardContent>
          </Card>

          <div className="space-y-3">
            {checkpoints.map((cp) => {
              const rec = recordByCp.get(cp.id);
              const stageStatus = rec ? 'Completed' : cp.is_mandatory ? 'Available' : 'Upcoming';
              return (
                <Card key={cp.id}>
                  <CardContent className="pt-4 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {rec ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
                      ) : (
                        <Clock className="h-5 w-5 text-[var(--text-muted)] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <p className="font-medium text-sm">
                          {cp.order_index}. {cp.name}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          {cp.location} {cp.is_mandatory ? '· Mandatory' : '· Optional'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <StatusBadge
                        label={stageStatus}
                        tone={rec ? 'valid' : cp.is_mandatory ? 'pending' : 'info'}
                      />
                      {rec && (
                        <p className="text-[11px] font-mono text-[var(--text-muted)]">
                          {new Date(rec.scanned_at).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </ApplicationShell>
  );
}
