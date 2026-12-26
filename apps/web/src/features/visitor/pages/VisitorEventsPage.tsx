// Web route: /visitor/events
import { getVisitorSession, setVisitorSession, useVisitorSession } from '@/lib/visitorSession';
import { Link } from 'react-router-dom';
import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, QrCode, Search, XCircle } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiRequest, type ApiEvent } from '@/lib/api';

interface ApiRegistration {
  id: string;
  event_id: string;
  attendee_id?: string | null;
  visitor_name: string;
  visitor_email: string;
  organization: string;
  visitor_category: string;
  status: string;
  pass_token?: string | null;
  pass_status: string;
  registered_at: string;
}

export function VisitorEventsPage() {
  const qc = useQueryClient();
  const session = useVisitorSession();
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<ApiEvent | null>(null);
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [visitorCategory, setVisitorCategory] = useState('Student');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', 'visitor'],
    queryFn: () => apiRequest<ApiEvent[]>('/api/v1/events', 'visitor'),
  });

  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', 'visitor', session?.user.id],
    enabled: Boolean(session),
    refetchInterval: 5000,
    queryFn: () => apiRequest<ApiRegistration[]>('/api/v1/registrations', 'visitor'),
  });

  const registerMut = useMutation({
    mutationFn: ({ eventId, payload }: { eventId: string; payload: Record<string, string> }) =>
      apiRequest<ApiRegistration>(`/api/v1/events/${eventId}/register`, 'visitor', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: ['registrations'] });
      const active = getVisitorSession();
      if (active) setVisitorSession({ ...active, registrationId: res.id });
      setFeedback(
        res.status === 'Approved'
          ? `Confirmed! Your QR Pass is ${res.pass_token}`
          : `Registration submitted (${res.status}). QR pass will be issued upon host approval.`,
      );
      setSelectedEvent(null);
    },
    onError: (err) => {
      setFeedback(err instanceof Error ? err.message : 'Registration failed');
    },
  });

  const cancelMut = useMutation({
    mutationFn: (regId: string) =>
      apiRequest<ApiRegistration>(`/api/v1/registrations/${regId}/cancel`, 'visitor', { method: 'POST' }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['registrations'] }),
  });

  const filteredEvents = events.filter(
    (e) =>
      !search.trim() ||
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.location.toLowerCase().includes(search.toLowerCase()),
  );

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !visitorName.trim()) return;
    await registerMut.mutateAsync({
      eventId: selectedEvent.id,
      payload: {
        visitor_name: visitorName.trim(),
        visitor_email: visitorEmail.trim(),
        organization: organization.trim(),
        visitor_category: visitorCategory,
      },
    });
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="Campus Events &amp; Passes"
        description="Browse published events, register to attend, and view your confirmed QR access passes."
      />

      {feedback && (
        <div className="mb-4 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-4 py-3 text-sm">
          {feedback}
        </div>
      )}

      <div className="mb-5 relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-2.5 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events by title or venue..."
          className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading events...</p>}
        {filteredEvents.map((ev) => (
          <Card key={ev.id}>
            <CardHeader>
              <div>
                <CardTitle className="text-base">{ev.name}</CardTitle>
              </div>
              <StatusBadge label={ev.status} tone="valid" />
            </CardHeader>
            <CardContent className="text-xs text-[var(--text-secondary)] space-y-2">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                {ev.location}
              </p>
              <p className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                {new Date(ev.start_time).toLocaleString()}
              </p>
              <p>{ev.description}</p>
              <Button size="sm" onClick={() => setSelectedEvent(ev)}>
                Register to Attend
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedEvent && (
        <Card className="mb-8 max-w-xl">
          <CardHeader>
            <CardTitle className="text-base">Register for {selectedEvent.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-3">
              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Your Full Name *"
                className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  value={visitorEmail}
                  onChange={(e) => setVisitorEmail(e.target.value)}
                  placeholder="Email"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Organization / University"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>
              <select
                value={visitorCategory}
                onChange={(e) => setVisitorCategory(e.target.value)}
                className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="Student">Student</option>
                <option value="Researcher">Researcher</option>
                <option value="Industry">Industry</option>
                <option value="Faculty">Faculty</option>
              </select>
              <div className="flex gap-2">
                <Button type="submit" disabled={registerMut.isPending}>
                  Submit Registration
                </Button>
                <Button type="button" variant="ghost" onClick={() => setSelectedEvent(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">My Registrations &amp; QR Passes</CardTitle>
          <CardDescription>QR passes are issued only after host approval or auto-confirmation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {registrations.map((reg) => (
            <div
              key={reg.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{reg.visitor_name}</span>
                  <StatusBadge
                    label={reg.status}
                    tone={reg.status === 'Approved' ? 'valid' : reg.status === 'Rejected' || reg.status === 'Cancelled' ? 'danger' : 'pending'}
                  />
                </div>
                <p className="text-[var(--text-secondary)]">
                  {events.find((e) => e.id === reg.event_id)?.name ?? 'Campus Event'} · {reg.visitor_category}
                </p>
                {reg.pass_token && reg.pass_status === 'Active' && (
                  <p className="flex items-center gap-1 font-mono text-emerald-400">
                    <QrCode className="h-3.5 w-3.5" />
                    Pass: {reg.pass_token}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Link to={`/visitor/nextstep?registration=${reg.id}`}>View Journey</Link>
                {reg.pass_token && reg.pass_status === 'Active' && (
                  <div className="bg-white p-1.5 rounded-lg">
                    <QRCodeSVG value={reg.pass_token} size={64} />
                  </div>
                )}
                {(reg.status === 'Pending' || reg.status === 'Approved') && (
                  <Button size="sm" variant="outline" onClick={() => void cancelMut.mutateAsync(reg.id)}>
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
          {registrations.length === 0 && (
            <p className="text-xs text-[var(--text-muted)]">No registrations yet.</p>
          )}
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
