// Web route: /security/verify/:token
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useGatePassAction, useVerifyPass } from '@/hooks/useGatesyncApi';
import type { ApiPassVerifyResult } from '@/lib/api';

export function SecurityVerifyPage() {
  const { token = 'GS-OPQ-88412' } = useParams();
  const [searchParams] = useSearchParams();
  const verify = useVerifyPass();
  const gateAction = useGatePassAction();
  const [result, setResult] = useState<ApiPassVerifyResult | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const method = (searchParams.get('method') as 'qr' | 'nfc' | 'manual') || 'qr';
  const simulated = searchParams.get('sim') === 'true';

  useEffect(() => {
    let active = true;
    verify
      .mutateAsync({ token, method, zone: 'North Gate · Lane 1', simulated })
      .then((res) => {
        if (active) setResult(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const verdict = result?.verdict ?? 'INVALID';

  return (
    <ApplicationShell>
      <PageHeader
        title="Pass Verification Result"
        description={`Evaluated opaque token: ${token}`}
        badge={
          result ? (
            <StatusBadge
              label={`${verdict}${result.simulated ? ' (Simulated)' : ''}`}
              tone={verdict === 'VALID' ? 'valid' : verdict === 'EXPIRED' ? 'warning' : 'danger'}
            />
          ) : undefined
        }
      />

      {!result && verify.isPending ? (
        <Skeleton className="h-52 max-w-2xl" />
      ) : verify.isError && !result ? (
        <ErrorState onRetry={() => verify.mutate({ token, method, zone: 'North Gate', simulated })} />
      ) : result ? (
        <Card className="max-w-2xl">
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-start gap-3.5">
              {verdict === 'VALID' ? (
                <CheckCircle2 className="h-7 w-7 text-[var(--accent-primary)] shrink-0" />
              ) : verdict === 'EXPIRED' || verdict === 'NEEDS_REVIEW' ? (
                <ShieldAlert className="h-7 w-7 text-[var(--warning)] shrink-0" />
              ) : (
                <XCircle className="h-7 w-7 text-[var(--danger)] shrink-0" />
              )}
              <div>
                <h2 className="text-lg font-semibold">Credential State: {verdict}</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">{result.reason}</p>
                {result.visitor_name && (
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Visitor: {result.visitor_name} · Visit {result.visit_id}
                  </p>
                )}
              </div>
            </div>

            {actionMsg && (
              <div className="rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] p-3 text-xs">
                {actionMsg}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Button
                disabled={verdict !== 'VALID' || gateAction.isPending}
                onClick={async () => {
                  const updated = await gateAction.mutateAsync({ token: result.token, action: 'check-in' });
                  setActionMsg(`Checked in ${updated.visitor_name} (${updated.id}).`);
                }}
              >
                Record Check-In
              </Button>
              <Button
                variant="outline"
                disabled={verdict !== 'VALID' || gateAction.isPending}
                onClick={async () => {
                  const updated = await gateAction.mutateAsync({ token: result.token, action: 'check-out' });
                  setActionMsg(`Checked out ${updated.visitor_name} (${updated.id}).`);
                }}
              >
                Record Check-Out
              </Button>
              <Button
                variant="danger"
                disabled={verdict === 'INVALID' || verdict === 'REVOKED' || gateAction.isPending}
                onClick={async () => {
                  await gateAction.mutateAsync({ token: result.token, action: 'revoke' });
                  setResult({ ...result, verdict: 'REVOKED', reason: 'Revoked by security officer.' });
                  setActionMsg(`Pass ${result.token} revoked.`);
                }}
              >
                Revoke Pass
              </Button>
              <Link to="/security/scan">
                <Button variant="ghost">Back to Scanner</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </ApplicationShell>
  );
}
