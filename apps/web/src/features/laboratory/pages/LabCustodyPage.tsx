// Web route: /lab/custody
import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Package, RotateCcw } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { apiRequest } from '@/lib/api';
import { useAssets, useAttendees } from '@/hooks/useGatesyncApi';

interface LoanItem {
  id: number;
  asset_id: string;
  asset_name: string;
  serial_number: string;
  checkout_condition: string;
  return_condition?: string | null;
  accessories_issued: string;
  item_status: string;
}

interface EquipmentLoan {
  id: string;
  event_id?: string | null;
  attendee_id: string;
  attendee_name: string;
  attendee_contact: string;
  issuing_staff_name: string;
  purpose: string;
  issued_at: string;
  expected_return_at: string;
  actual_return_at?: string | null;
  status: string;
  loan_qr_token: string;
  loan_qr_status: string;
  visitor_checkout_status: string;
  is_overdue: boolean;
  overdue_minutes: number;
  items: LoanItem[];
}

export function LabCustodyPage() {
  const qc = useQueryClient();
  const { data: assets = [] } = useAssets('lab');
  const { data: attendees = [] } = useAttendees('EVT-2026-01', '', 'lab');

  const { data: loans = [], isLoading } = useQuery({
    queryKey: ['loans', 'lab'],
    queryFn: () => apiRequest<EquipmentLoan[]>('/api/v1/loans', 'lab'),
  });

  const issueLoan = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<EquipmentLoan>('/api/v1/loans', 'lab', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['loans'] });
      void qc.invalidateQueries({ queryKey: ['assets'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const returnLoan = useMutation({
    mutationFn: ({ loanId, assetId, condition }: { loanId: string; assetId: string; condition: string }) =>
      apiRequest<EquipmentLoan>(`/api/v1/loans/${loanId}/return`, 'lab', {
        method: 'POST',
        body: JSON.stringify({
          inspection_notes: `Post-return inspection (${condition})`,
          items: [
            {
              asset_id: assetId,
              return_condition: condition,
              accessories_returned: 'Verified',
              item_status: condition === 'Damaged' ? 'Damaged' : 'Returned',
            },
          ],
        }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['loans'] });
      void qc.invalidateQueries({ queryKey: ['assets'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });

  const availableAssets = assets.filter((a) => a.availability === 'Available' && a.condition !== 'Damaged');
  const [attendeeId, setAttendeeId] = useState('ATT-2026-001');
  const [assetId, setAssetId] = useState('');
  const [purpose, setPurpose] = useState('');
  const [accessories, setAccessories] = useState('Power adapter, probe kit');
  const [hours, setHours] = useState(4);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetAsset = assetId || availableAssets[0]?.id;
    if (!targetAsset || !purpose.trim()) return;
    setFeedback(null);
    const expected = new Date(Date.now() + hours * 3600 * 1000).toISOString();
    try {
      const res = await issueLoan.mutateAsync({
        event_id: 'EVT-2026-01',
        attendee_id: attendeeId,
        purpose: purpose.trim(),
        expected_return_at: expected,
        borrower_ack: true,
        issuer_ack: true,
        items: [{ asset_id: targetAsset, checkout_condition: 'Good', accessories_issued: accessories }],
      });
      setFeedback(`Issued loan ${res.id} to ${res.attendee_name}.`);
      setPurpose('');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to issue equipment');
    }
  };

  const overdueLoans = loans.filter((l) => l.is_overdue);

  return (
    <ApplicationShell>
      <PageHeader
        title="Equipment Custody &amp; Loan Management"
        description="Issue laboratory equipment to verified attendees, track custody, and manage returns & overdue loans."
      />

      {overdueLoans.length > 0 && (
        <div className="mb-5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300 flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            <strong>{overdueLoans.length} Overdue Loan(s):</strong>{' '}
            {overdueLoans.map((l) => `${l.id} (${l.attendee_name}, ${l.overdue_minutes}m overdue)`).join('; ')}
          </span>
        </div>
      )}

      {feedback && (
        <div className="mb-4 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-4 py-3 text-sm">
          {feedback}
        </div>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4 text-[var(--accent-primary)]" />
            Issue Equipment Loan
          </CardTitle>
          <CardDescription>Verifies attendee &amp; asset availability, records accessories, and sets return deadline.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleIssue} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={attendeeId}
              onChange={(e) => setAttendeeId(e.target.value)}
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
            >
              {attendees.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.full_name} · {a.organization || 'Guest'}
                </option>
              ))}
            </select>
            <select
              value={assetId || availableAssets[0]?.id || ''}
              onChange={(e) => setAssetId(e.target.value)}
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
            >
              {availableAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} · {a.lab}
                </option>
              ))}
              {availableAssets.length === 0 && <option value="">No available assets</option>}
            </select>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Purpose of borrowing *"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
            />
            <input
              type="text"
              value={accessories}
              onChange={(e) => setAccessories(e.target.value)}
              placeholder="Accessories issued"
              className="h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={72}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-20 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 text-sm text-[var(--text-primary)]"
                title="Duration (hours)"
              />
              <Button type="submit" size="sm" disabled={issueLoan.isPending || availableAssets.length === 0}>
                Issue
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Active &amp; Historical Equipment Loans</CardTitle>
          <CardDescription>Accept returns with condition inspection; damaged items route to maintenance.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading loans...</p>}
          {loans.map((loan) => (
            <div
              key={loan.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[var(--text-muted)]">{loan.id}</span>
                  <span className="font-medium text-sm">{loan.attendee_name}</span>
                  <StatusBadge
                    label={loan.is_overdue ? `Overdue (${loan.overdue_minutes}m)` : loan.status}
                    tone={loan.is_overdue || loan.status === 'Damaged' ? 'danger' : loan.status === 'Returned' ? 'valid' : 'pending'}
                  />
                  {loan.visitor_checkout_status && (
                    <StatusBadge label={loan.visitor_checkout_status} tone="danger" />
                  )}
                </div>
                <span className="text-xs text-[var(--text-muted)]">
                  Due: {new Date(loan.expected_return_at).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Purpose: {loan.purpose} · Loan QR: <span className="font-mono">{loan.loan_qr_token}</span> ({loan.loan_qr_status})
              </p>
              <div className="space-y-1.5 pt-1">
                {loan.items.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-xs border-t border-[var(--border-subtle)] pt-2">
                    <span>
                      <strong>{item.asset_name}</strong> (<span className="font-mono">{item.asset_id}</span>) · {item.item_status}
                    </span>
                    {item.item_status === 'Issued' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void returnLoan.mutateAsync({ loanId: loan.id, assetId: item.asset_id, condition: 'Good' })}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept Return (Good)
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => void returnLoan.mutateAsync({ loanId: loan.id, assetId: item.asset_id, condition: 'Damaged' })}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Flag Damaged
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {!isLoading && loans.length === 0 && (
            <p className="text-xs text-[var(--text-muted)]">No equipment loans recorded yet.</p>
          )}
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
