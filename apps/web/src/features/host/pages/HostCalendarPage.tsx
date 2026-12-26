// Web route: /host/calendar
import React, { useState } from 'react';
import { Calendar as CalendarIcon, Check, Edit3, Plus, X } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  useApproveVisit,
  useCreateVisit,
  useRejectVisit,
  useUpdateVisit,
  useVisits,
} from '@/hooks/useGatesyncApi';

export function HostCalendarPage() {
  const { data: visits = [], isLoading, error } = useVisits('host');
  const createVisit = useCreateVisit();
  const updateVisit = useUpdateVisit('host');
  const approveVisit = useApproveVisit();
  const rejectVisit = useRejectVisit();

  const [showCreate, setShowCreate] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [organization, setOrganization] = useState('');
  const [purpose, setPurpose] = useState('');
  const [zone, setZone] = useState('Mechatronics Lab 204');
  const [scheduledWindow, setScheduledWindow] = useState('Tomorrow, 10:00 – 12:00');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWindow, setEditWindow] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !purpose.trim()) return;
    await createVisit.mutateAsync({
      visitor_name: visitorName.trim(),
      organization: organization.trim() || 'External Visitor',
      host_user_id: 'usr-hst-01',
      purpose: purpose.trim(),
      zone: zone.trim(),
      scheduled_window: scheduledWindow.trim(),
      language: 'en',
    });
    setVisitorName('');
    setOrganization('');
    setPurpose('');
    setShowCreate(false);
  };

  const handleSaveEdit = async (visitId: string) => {
    if (!editWindow.trim()) return;
    await updateVisit.mutateAsync({ visitId, scheduled_window: editWindow.trim() });
    setEditingId(null);
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="Appointment Calendar"
        description="Scheduled visitor windows and authorized laboratory slots."
        actions={
          <Button size="sm" onClick={() => setShowCreate((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            New Appointment
          </Button>
        }
      />

      {showCreate && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Schedule Visitor Appointment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="Visitor Name *"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Organization"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Purpose *"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="Zone / Lab"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={scheduledWindow}
                  onChange={(e) => setScheduledWindow(e.target.value)}
                  placeholder="Time Window"
                  className="flex-1 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <Button type="submit" size="sm" disabled={createVisit.isPending}>
                  Create
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading appointments...</p>}
      {error && (
        <p className="text-sm text-red-400">
          Failed to load appointments: {error instanceof Error ? error.message : 'Unknown error'}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visits.map((visit) => (
          <Card key={visit.id}>
            <CardHeader>
              <div className="flex-1">
                {editingId === visit.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editWindow}
                      onChange={(e) => setEditWindow(e.target.value)}
                      className="h-8 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 text-xs text-[var(--text-primary)]"
                    />
                    <Button size="sm" onClick={() => void handleSaveEdit(visit.id)} disabled={updateVisit.isPending}>
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CalendarIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                    {visit.scheduled_window}
                  </CardTitle>
                )}
              </div>
              <StatusBadge
                label={visit.status}
                tone={
                  visit.status === 'Pending'
                    ? 'pending'
                    : visit.status === 'Rejected'
                      ? 'danger'
                      : 'valid'
                }
              />
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p className="font-medium">
                {visit.visitor_name} · {visit.organization}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">{visit.purpose}</p>
              <p className="text-xs text-[var(--text-muted)]">
                {visit.zone} · {visit.scheduled_window}
              </p>
              <div className="pt-2 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(visit.id);
                    setEditWindow(visit.scheduled_window);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Reschedule
                </Button>
                {visit.status === 'Pending' && (
                  <>
                    <Button
                      size="sm"
                      disabled={approveVisit.isPending}
                      onClick={() => void approveVisit.mutateAsync({ visitId: visit.id })}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={rejectVisit.isPending}
                      onClick={() =>
                        void rejectVisit.mutateAsync({
                          visitId: visit.id,
                          reason: 'Schedule conflict with lab maintenance',
                        })
                      }
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ApplicationShell>
  );
}
