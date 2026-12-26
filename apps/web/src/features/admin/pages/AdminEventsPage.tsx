// Web route: /admin/events
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Calendar, CheckCircle2, QrCode, ShieldAlert } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiRequest, type ApiAttendee, type ApiEvent } from '@/lib/api';
import { useAttendanceDashboard, useAttendees, useAuditEvents } from '@/hooks/useGatesyncApi';

export function AdminEventsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'events' | 'passes' | 'monitoring' | 'audit'>('events');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', 'admin'],
    queryFn: () => apiRequest<ApiEvent[]>('/api/v1/events', 'admin'),
  });

  const { data: attendees = [] } = useAttendees('EVT-2026-01', '', 'admin');
  const { data: dashboard } = useAttendanceDashboard('EVT-2026-01', '', 'admin');
  const { data: auditEvents = [] } = useAuditEvents();

  const updateEventStatus = useMutation({
    mutationFn: ({ eventId, status }: { eventId: string; status: string }) =>
      apiRequest<ApiEvent>(`/api/v1/events/${eventId}`, 'admin', {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['events'] }),
  });

  const revokePass = useMutation({
    mutationFn: (attendeeId: string) =>
      apiRequest<ApiAttendee>(`/api/v1/attendees/${attendeeId}/revoke`, 'admin', { method: 'POST' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['attendees'] });
      void qc.invalidateQueries({ queryKey: ['attendance-dashboard'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  return (
    <ApplicationShell>
      <PageHeader
        title="Administrator Event Management"
        description="Approve, publish, or cancel campus events, manage digital passes, and monitor live attendance."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <Button size="sm" variant={tab === 'events' ? 'primary' : 'outline'} onClick={() => setTab('events')}>
          <Calendar className="h-3.5 w-3.5" />
          All Events ({events.length})
        </Button>
        <Button size="sm" variant={tab === 'passes' ? 'primary' : 'outline'} onClick={() => setTab('passes')}>
          <QrCode className="h-3.5 w-3.5" />
          Digital Passes ({attendees.length})
        </Button>
        <Button size="sm" variant={tab === 'monitoring' ? 'primary' : 'outline'} onClick={() => setTab('monitoring')}>
          <CheckCircle2 className="h-3.5 w-3.5" />
          Live Monitoring
        </Button>
        <Button size="sm" variant={tab === 'audit' ? 'primary' : 'outline'} onClick={() => setTab('audit')}>
          <ShieldAlert className="h-3.5 w-3.5" />
          Event Audit Logs
        </Button>
      </div>

      {tab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading events...</p>}
          {events.map((ev) => (
            <Card key={ev.id}>
              <CardHeader>
                <div>
                  <CardTitle className="text-base">{ev.name}</CardTitle>
                  <CardDescription className="text-xs">{ev.location}</CardDescription>
                </div>
                <StatusBadge
                  label={ev.status}
                  tone={ev.status === 'Cancelled' ? 'danger' : ev.status === 'Pending Approval' ? 'pending' : 'valid'}
                />
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-[var(--text-secondary)]">
                <p>{ev.description || 'No description provided.'}</p>
                <div className="flex flex-wrap gap-2">
                  {ev.status !== 'Published' && (
                    <Button size="sm" onClick={() => void updateEventStatus.mutateAsync({ eventId: ev.id, status: 'Published' })}>
                      Publish
                    </Button>
                  )}
                  {ev.status !== 'Cancelled' && (
                    <Button size="sm" variant="danger" onClick={() => void updateEventStatus.mutateAsync({ eventId: ev.id, status: 'Cancelled' })}>
                      Cancel Event
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'passes' && (
        <div className="space-y-2.5">
          {attendees.map((att) => (
            <Card key={att.id}>
              <CardContent className="pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[var(--text-primary)]">{att.full_name}</span>
                    <span className="text-[var(--text-muted)]">{att.organization || 'Independent'}</span>
                    <StatusBadge label={att.pass_status} tone={att.pass_status === 'Active' ? 'valid' : 'danger'} />
                  </div>
                  <p className="font-mono text-[var(--text-secondary)] mt-0.5">Pass: {att.pass_token}</p>
                </div>
                {att.pass_status === 'Active' && (
                  <Button size="sm" variant="danger" onClick={() => void revokePass.mutateAsync(att.id)}>
                    <Ban className="h-3.5 w-3.5" />
                    Revoke Pass
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'monitoring' && dashboard && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs text-[var(--text-secondary)]">Total Registered</p>
              <p className="text-2xl font-semibold mt-1">{dashboard.total_registered}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs text-[var(--text-secondary)]">Currently Checked In</p>
              <p className="text-2xl font-semibold mt-1">{dashboard.currently_checked_in}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs text-[var(--text-secondary)]">Completed Event</p>
              <p className="text-2xl font-semibold mt-1">{dashboard.completed_event}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'audit' && (
        <div className="space-y-2">
          {auditEvents.slice(0, 20).map((ev) => (
            <Card key={ev.id}>
              <CardContent className="pt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <StatusBadge label={ev.action} tone="info" />
                  <span className="ml-2 text-[var(--text-primary)]">{ev.detail}</span>
                </div>
                <span className="font-mono text-[var(--text-muted)]">
                  {new Date(ev.created_at).toLocaleString()}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </ApplicationShell>
  );
}
