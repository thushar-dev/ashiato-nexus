// Web route: /lab/checkout
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAssets, useCheckoutAsset, useVisits } from '@/hooks/useGatesyncApi';

export function LabCheckoutPage() {
  const navigate = useNavigate();
  const { data: assets = [] } = useAssets('lab');
  const { data: visits = [] } = useVisits('lab');
  const checkout = useCheckoutAsset();

  const available = assets.filter((a) => a.availability === 'Available');
  const [assetId, setAssetId] = useState('AST-318');
  const [visitId, setVisitId] = useState('VST-2026-084');
  const [condition, setCondition] = useState<'Good' | 'Fair' | 'Damaged'>('Good');
  const [notes, setNotes] = useState('Pre-issue calibration seal verified.');

  const selectedAssetId = available.some((a) => a.id === assetId)
    ? assetId
    : available[0]?.id ?? '';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetId) return;
    await checkout.mutateAsync({
      assetId: selectedAssetId,
      visit_id: visitId,
      condition,
      notes,
    });
    navigate(`/lab/equipment/${selectedAssetId}`);
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="Issue Equipment"
        description="Assign an available asset to an approved visit after verifying lab checklist completion."
      />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Pre-Issue Checkout Form</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="checkout-asset" className="block text-xs font-medium mb-1.5">
                Available Asset
              </label>
              <select
                id="checkout-asset"
                value={selectedAssetId}
                onChange={(e) => setAssetId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              >
                {available.length === 0 ? (
                  <option value="">No available assets</option>
                ) : (
                  available.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} · {a.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label htmlFor="checkout-visit" className="block text-xs font-medium mb-1.5">
                Visit ID
              </label>
              <select
                id="checkout-visit"
                value={visitId}
                onChange={(e) => setVisitId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm font-mono"
              >
                {visits.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id} · {v.visitor_name} ({v.checklist_completed ? 'Checklist OK' : 'Checklist Pending'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5">Pre-Checkout Condition</label>
              <div className="flex gap-2">
                {(['Good', 'Fair'] as const).map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={condition === c ? 'primary' : 'outline'}
                    onClick={() => setCondition(c)}
                  >
                    {c}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="checkout-notes" className="block text-xs font-medium mb-1.5">
                Inspection Notes
              </label>
              <input
                id="checkout-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>
            {checkout.isError && (
              <p role="alert" className="text-xs text-[var(--danger)]">
                {checkout.error.message}
              </p>
            )}
            <Button type="submit" disabled={!selectedAssetId || checkout.isPending}>
              {checkout.isPending ? 'Issuing...' : 'Confirm Checkout'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
