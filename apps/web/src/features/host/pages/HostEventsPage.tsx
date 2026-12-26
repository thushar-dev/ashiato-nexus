// Web route: /host/events
import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Check, MapPin, Plus, Users, X } from 'lucide-react';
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

export function HostEventsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'events' | 'create' | 'approvals'>('events');

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', 'host'],
    queryFn: () => apiRequest<ApiEvent[]>('/api/v1/events', 'host'),
  });

  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', 'host'],
    queryFn: () => apiRequest<ApiRegistration[]>('/api/v1/registrations', 'host'),
  });

  const createEvent = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<ApiEvent>('/api/v1/events', 'host', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['events'] });
      setTab('events');
    },
  });

  const approveReg = useMutation({
    mutationFn: (regId: string) =>
      apiRequest<ApiRegistration>(`/api/v1/registrations/${regId}/approve`, 'host', { method: 'POST' }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['registrations'] }),
  });

  const rejectReg = useMutation({
    mutationFn: (regId: string) =>
      apiRequest<ApiRegistration>(`/api/v1/registrations/${regId}/reject`, 'host', {
        method: 'POST',
        body: JSON.stringify({ reason: 'Not eligible for this session' }),
      }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['registrations'] }),
  });

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Workshop');
  const [department, setDepartment] = useState('Robotics & Mechatronics');
  const [location, setLocation] = useState('Mechatronics Lab 204');
  const [maxCapacity, setMaxCapacity] = useState(50);
  const [approvalMode, setApprovalMode] = useState<'manual' | 'auto'>('manual');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createEvent.mutateAsync({
      name: name.trim(),
      category,
      department,
      location: location.trim(),
      max_capacity: Number(maxCapacity) || 50,
      approval_mode: approvalMode,
      description: description.trim(),
      status: 'Published',
    });
    setName('');
    setDescription('');
  };

  const pendingRegs = registrations.filter((r) => r.status === 'Pending');

  return (
    <ApplicationShell>
      <PageHeader
        title="Event Management"
        description="Create and publish campus events, configure checkpoints, and manage attendee approvals."
        actions={
          <Button size="sm" onClick={() => setTab('create')}>
            <Plus className="h-3.5 w-3.5" />
            Create Event
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        <Button size="sm" variant={tab === 'events' ? 'primary' : 'outline'} onClick={() => setTab('events')}>
          <Calendar className="h-3.5 w-3.5" />
          My Events ({events.length})
        </Button>
        <Button size="sm" variant={tab === 'approvals' ? 'primary' : 'outline'} onClick={() => setTab('approvals')}>
          <Users className="h-3.5 w-3.5" />
          Approval Inbox ({pendingRegs.length})
        </Button>
        <Button size="sm" variant={tab === 'create' ? 'primary' : 'outline'} onClick={() => setTab('create')}>
          <Plus className="h-3.5 w-3.5" />
          Create Event
        </Button>
      </div>

      {tab === 'create' && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Create New Event</CardTitle>
            <CardDescription>Publishes event with default Main Entrance, Registration, and Final Exit checkpoints.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Event Title *"
                className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Category"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Department"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Venue / Location *"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="number"
                  min={1}
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(Number(e.target.value))}
                  placeholder="Max Capacity"
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <select
                  value={approvalMode}
                  onChange={(e) => setApprovalMode(e.target.value as 'manual' | 'auto')}
                  className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="manual">Manual Approval</option>
                  <option value="auto">Auto-Confirm</option>
                </select>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description & equipment requirements..."
                rows={3}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)]"
              />
              <Button type="submit" disabled={createEvent.isPending}>
                Publish Event
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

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
                <StatusBadge label={ev.status} tone="valid" />
              </CardHeader>
              <CardContent className="text-xs text-[var(--text-secondary)] space-y-2">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  {ev.location}
                </p>
                <p>{ev.description || 'No description provided.'}</p>
                <p className="text-[var(--text-muted)]">
                  Checkpoints: {ev.checkpoints.map((c) => c.name).join(' → ')}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'approvals' && (
        <div className="space-y-3">
          {registrations.map((reg) => (
            <Card key={reg.id}>
              <CardContent className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[var(--text-primary)]">{reg.visitor_name}</span>
                    <StatusBadge
                      label={reg.status}
                      tone={reg.status === 'Approved' ? 'valid' : reg.status === 'Rejected' ? 'danger' : 'pending'}
                    />
                  </div>
                  <p className="text-[var(--text-secondary)]">
                    {events.find((e) => e.id === reg.event_id)?.name ?? 'Campus Event'} · {reg.visitor_category} · {reg.organization || 'Independent'}
                  </p>
                  {reg.pass_token && (
                    <p className="font-mono text-emerald-400">QR Pass: {reg.pass_token}</p>
                  )}
                </div>
                {reg.status === 'Pending' && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => void approveReg.mutateAsync(reg.id)} disabled={approveReg.isPending}>
                      <Check className="h-3.5 w-3.5" />
                      Approve &amp; Issue QR
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => void rejectReg.mutateAsync(reg.id)} disabled={rejectReg.isPending}>
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          {registrations.length === 0 && (
            <p className="text-sm text-[var(--text-muted)]">No event registrations yet.</p>
          )}
        </div>
      )}
    </ApplicationShell>
  );
}
