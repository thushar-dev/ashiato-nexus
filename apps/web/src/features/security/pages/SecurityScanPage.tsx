// Web route: /security/scan
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, MapPin, QrCode, Search, ShieldCheck, XCircle } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CameraQrScanner } from '@/components/qr/CameraQrScanner';
import {
  useAttendees,
  useEvents,
  useScanAttendance,
  useVerifyPass,
} from '@/hooks/useGatesyncApi';
import type { ApiAttendanceScanResponse } from '@/lib/api';

export function SecurityScanPage() {
  const navigate = useNavigate();
  const verifyPass = useVerifyPass();
  const scanAttendance = useScanAttendance('security');
  const { data: events = [] } = useEvents('security');

  const [scanMode, setScanMode] = useState<'checkpoint' | 'gate'>('checkpoint');
  const [selectedEventId, setSelectedEventId] = useState('EVT-2026-01');
  const [selectedCheckpointId, setSelectedCheckpointId] = useState('CP-02');
  const [token, setToken] = useState('');
  const [lookupQuery, setLookupQuery] = useState('');
  const [scanFeedback, setScanFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    detail?: ApiAttendanceScanResponse;
  } | null>(null);

  const activeEvent = events.find((e) => e.id === selectedEventId) ?? events[0];
  const checkpoints = activeEvent?.checkpoints ?? [];

  useEffect(() => {
    if (checkpoints.length > 0 && !checkpoints.some((c) => c.id === selectedCheckpointId)) {
      setSelectedCheckpointId(checkpoints[0].id);
    }
  }, [checkpoints, selectedCheckpointId]);

  const { data: matchedAttendees = [] } = useAttendees(selectedEventId, lookupQuery, 'security');

  const handleCheckpointScan = async (passToken: string, method: 'qr' | 'manual') => {
    const clean = passToken.trim();
    if (!clean || !selectedCheckpointId) return;
    setScanFeedback(null);
    try {
      const res = await scanAttendance.mutateAsync({
        pass_token: clean,
        event_id: selectedEventId,
        checkpoint_id: selectedCheckpointId,
        method,
      });
      setScanFeedback({
        type: 'success',
        message: res.message,
        detail: res,
      });
    } catch (err) {
      setScanFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Scan validation failed',
      });
    }
  };

  const handleGateVerify = async (targetToken: string) => {
    const clean = targetToken.trim();
    if (!clean) return;
    await verifyPass.mutateAsync({
      token: clean,
      method: 'qr',
      zone: 'North Gate · Lane 1',
      simulated: false,
    });
    navigate(`/security/verify/${encodeURIComponent(clean)}?method=qr&sim=false`);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    if (scanMode === 'checkpoint') {
      void handleCheckpointScan(token, 'manual');
    } else {
      void handleGateVerify(token);
    }
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="QR Pass &amp; Checkpoint Scanner"
        description="Live camera QR scanning with backend validation, duplicate prevention, and manual attendee lookup fallback."
        badge={
          <StatusBadge
            label={scanMode === 'checkpoint' ? 'Event Checkpoint Mode' : 'Gate Pass Mode'}
            tone="info"
          />
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={scanMode === 'checkpoint' ? 'primary' : 'outline'}
          onClick={() => {
            setScanMode('checkpoint');
            setScanFeedback(null);
          }}
        >
          <MapPin className="h-3.5 w-3.5" />
          Event Checkpoint Attendance
        </Button>
        <Button
          size="sm"
          variant={scanMode === 'gate' ? 'primary' : 'outline'}
          onClick={() => {
            setScanMode('gate');
            setScanFeedback(null);
          }}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Gate Visitor Pass Verification
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[var(--accent-primary)]" />
                Camera QR Scanner
              </CardTitle>
              <CardDescription>
                {scanMode === 'checkpoint'
                  ? 'Select the active checkpoint and scan an attendee QR pass.'
                  : 'Scan a visitor gate pass QR code to verify entry/exit.'}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {scanMode === 'checkpoint' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Event
                  </label>
                  <select
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Checkpoint
                  </label>
                  <select
                    value={selectedCheckpointId}
                    onChange={(e) => setSelectedCheckpointId(e.target.value)}
                    className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    {checkpoints.map((cp) => (
                      <option key={cp.id} value={cp.id}>
                        {cp.order_index}. {cp.name} ({cp.location})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <CameraQrScanner
              disabled={scanAttendance.isPending || verifyPass.isPending}
              onScan={(decoded) => {
                setToken(decoded);
                if (scanMode === 'checkpoint') {
                  void handleCheckpointScan(decoded, 'qr');
                } else {
                  void handleGateVerify(decoded);
                }
              }}
            />

            {scanFeedback && (
              <div
                className={`rounded-xl border p-3.5 text-sm flex items-start gap-2.5 ${
                  scanFeedback.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-red-500/40 bg-red-500/10 text-red-300'
                }`}
              >
                {scanFeedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
                )}
                <div>
                  <p className="font-medium">{scanFeedback.message}</p>
                  {scanFeedback.detail?.record && (
                    <p className="text-xs opacity-80 mt-0.5">
                      Attendee: {scanFeedback.detail.attendee?.full_name} ·
                      Checkpoint: {scanFeedback.detail.record.checkpoint_name} ·
                      Staff: {scanFeedback.detail.record.staff_name}
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-4 w-4 text-[var(--accent-primary)]" />
                Manual Lookup Fallback
              </CardTitle>
              <CardDescription>
                Enter a QR pass token directly or search registered attendees if camera access is unavailable.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleManualSubmit} className="space-y-2.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Pass Token
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder={scanMode === 'checkpoint' ? 'e.g. ATT-QR-88412' : 'e.g. GS-OPQ-77109'}
                  className="flex-1 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm font-mono text-[var(--text-primary)]"
                />
                <Button type="submit" size="sm" disabled={scanAttendance.isPending || verifyPass.isPending}>
                  {scanMode === 'checkpoint' ? 'Record' : 'Verify'}
                </Button>
              </div>
            </form>

            {scanMode === 'checkpoint' && (
              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Search Registered Attendees
                </label>
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Search by name, ID, or organization..."
                  className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                />
                <div className="max-h-56 overflow-y-auto space-y-1.5">
                  {matchedAttendees.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{att.full_name}</p>
                        <p className="text-[var(--text-muted)] font-mono">
                          {att.id} · {att.pass_token}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={scanAttendance.isPending}
                        onClick={() => {
                          setToken(att.pass_token);
                          void handleCheckpointScan(att.pass_token, 'manual');
                        }}
                      >
                        Check In
                      </Button>
                    </div>
                  ))}
                  {matchedAttendees.length === 0 && (
                    <p className="text-xs text-[var(--text-muted)] py-2">No matching attendees found.</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ApplicationShell>
  );
}
