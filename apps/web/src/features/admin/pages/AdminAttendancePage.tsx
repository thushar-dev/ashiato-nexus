// Web route: /admin/attendance
import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  QrCode,
  Search,
  Users,
  X,
} from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  useAttendanceDashboard,
  useRegisterAttendee,
} from '@/hooks/useGatesyncApi';
import type { ApiAttendeeJourney } from '@/lib/api';

export function AdminAttendancePage() {
  const [search, setSearch] = useState('');
  const { data: dashboard, isLoading, error } = useAttendanceDashboard('EVT-2026-01', search, 'admin');
  const registerAttendee = useRegisterAttendee('admin');

  const [showRegister, setShowRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedJourney, setSelectedJourney] = useState<ApiAttendeeJourney | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    await registerAttendee.mutateAsync({
      event_id: 'EVT-2026-01',
      full_name: fullName.trim(),
      email: email.trim(),
      organization: organization.trim(),
      phone: phone.trim(),
    });
    setFullName('');
    setEmail('');
    setOrganization('');
    setPhone('');
    setShowRegister(false);
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="Attendee Journey &amp; Checkpoint Tracking"
        description="End-to-end event attendance, checkpoint progression, missed mandatory stages, and QR pass management."
        actions={
          <Button size="sm" onClick={() => setShowRegister((v) => !v)}>
            <Plus className="h-3.5 w-3.5" />
            Register Attendee
          </Button>
        }
      />

      {showRegister && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Register New Event Attendee</CardTitle>
            <CardDescription>Generates a unique attendee ID and QR-based digital pass.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name *"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Organization"
                className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone"
                  className="flex-1 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <Button type="submit" size="sm" disabled={registerAttendee.isPending}>
                  Save
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading attendance dashboard...</p>}
      {error && (
        <p className="text-sm text-red-400">
          Failed to load attendance dashboard: {error instanceof Error ? error.message : 'Unknown error'}
        </p>
      )}

      {dashboard && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Total Registered</p>
                  <p className="text-2xl font-semibold mt-1">{dashboard.total_registered}</p>
                </div>
                <Users className="h-5 w-5 text-[var(--accent-primary)]" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Currently Checked In</p>
                  <p className="text-2xl font-semibold mt-1">{dashboard.currently_checked_in}</p>
                </div>
                <Clock className="h-5 w-5 text-amber-400" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">Completed Event (Final Exit)</p>
                  <p className="text-2xl font-semibold mt-1">{dashboard.completed_event}</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Checkpoint-wise Attendance Counts</CardTitle>
              <CardDescription>{dashboard.event_name}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {dashboard.checkpoint_counts.map((cp) => (
                  <div
                    key={cp.checkpoint_id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 space-y-1"
                  >
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      #{cp.order_index} {cp.is_mandatory ? '· Mandatory' : ''}
                    </p>
                    <p className="text-xs font-medium text-[var(--text-primary)] line-clamp-2">{cp.checkpoint_name}</p>
                    <p className="text-lg font-semibold text-[var(--accent-primary)]">{cp.count}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-base">Attendee Journeys</CardTitle>
                <CardDescription>Click any attendee to inspect their full checkpoint timeline and QR pass.</CardDescription>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 absolute left-3 top-2.5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search attendee, ID, or QR token..."
                  className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] pl-9 pr-3 text-sm text-[var(--text-primary)]"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {dashboard.attendees.map((j) => (
                <div
                  key={j.attendee.id}
                  onClick={() => setSelectedJourney(j)}
                  className="cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 hover:border-[var(--accent-primary)]/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{j.attendee.full_name}</span>
                      <span className="text-xs text-[var(--text-muted)]">{j.attendee.organization || 'Independent'}</span>
                      <StatusBadge
                        label={j.journey_status}
                        tone={
                          j.journey_status === 'Completed'
                            ? 'valid'
                            : j.journey_status === 'Checked In'
                              ? 'info'
                              : 'pending'
                        }
                      />
                      {j.attendee.pass_status !== 'Active' && (
                        <StatusBadge label={j.attendee.pass_status} tone="danger" />
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {j.attendee.organization || 'Independent'} · Pass:{' '}
                      <span className="font-mono">{j.attendee.pass_token}</span>
                    </p>
                    {j.missed_mandatory_checkpoints.length > 0 && (
                      <p className="text-xs text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Missed mandatory: {j.missed_mandatory_checkpoints.join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] sm:text-right space-y-0.5">
                    <p className="flex items-center sm:justify-end gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                      {j.last_checkpoint_name ?? 'No checkpoints yet'}
                    </p>
                    {j.last_scanned_at && (
                      <p className="text-[var(--text-muted)]">
                        {new Date(j.last_scanned_at).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {dashboard.attendees.length === 0 && (
                <p className="text-sm text-[var(--text-muted)] py-4 text-center">No attendees match your search.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {selectedJourney && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <CardTitle>{selectedJourney.attendee.full_name}</CardTitle>
                <CardDescription>
                  {selectedJourney.attendee.organization || 'Independent'}
                </CardDescription>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setSelectedJourney(null)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
                <div className="bg-white p-2.5 rounded-lg">
                  <QRCodeSVG value={selectedJourney.attendee.pass_token} size={110} />
                </div>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-1.5 font-medium text-sm">
                    <QrCode className="h-4 w-4 text-[var(--accent-primary)]" />
                    Digital Pass: <span className="font-mono">{selectedJourney.attendee.pass_token}</span>
                  </p>
                  <p className="text-[var(--text-secondary)]">Status: {selectedJourney.journey_status}</p>
                  <p className="text-[var(--text-secondary)]">Pass State: {selectedJourney.attendee.pass_status}</p>
                  {selectedJourney.missed_mandatory_checkpoints.length > 0 && (
                    <p className="text-amber-400">
                      Missed mandatory: {selectedJourney.missed_mandatory_checkpoints.join(', ')}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-3">Attendance Timeline</h4>
                {selectedJourney.records.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No checkpoint scans recorded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedJourney.records.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-medium text-sm text-[var(--text-primary)]">{rec.checkpoint_name}</p>
                          <p className="text-[var(--text-secondary)]">
                            Scanned by {rec.staff_name} ({rec.method.toUpperCase()}) · {rec.scan_status}
                          </p>
                        </div>
                        <span className="text-[var(--text-muted)] font-mono">
                          {new Date(rec.scanned_at).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </ApplicationShell>
  );
}
