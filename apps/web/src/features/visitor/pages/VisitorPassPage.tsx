// Web route: /visitor/pass/:id?
import { useVisitorSession } from '@/lib/visitorSession';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, QrCode, ShieldCheck, Smartphone } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useVisitDetail } from '@/hooks/useGatesyncApi';

export function VisitorPassPage() {
  const { id: paramId } = useParams();
  const session = useVisitorSession();
  const id = paramId || session?.visitId || '';
  const { data: visit, isLoading, isError, refetch } = useVisitDetail(id, 'visitor');

  return (
    <ApplicationShell>
      <PageHeader
        title="Universal Digital Passport"
        description="Present this opaque, time-bound credential at the gate or lab turnstile."
        badge={
          visit ? (
            <StatusBadge
              label={visit.pass_revoked ? 'Revoked' : visit.status}
              tone={visit.pass_revoked || visit.status === 'Rejected' ? 'danger' : visit.pass_token ? 'valid' : 'pending'}
            />
          ) : undefined
        }
        actions={
          <Link to={`/visitor/journey/${id}`}>
            <Button variant="outline" size="sm">
              View NextStep
            </Button>
          </Link>
        }
      />

      {!id ? <p>No visit selected. Register a visit or select one from Visitor History.</p> : isLoading ? (
        <Skeleton className="h-72 max-w-4xl" />
      ) : isError || !visit ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-4xl">
          <Card className="md:col-span-5 overflow-hidden">
            <div className="bg-[var(--deep-blue)] p-5 text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#9DBFC1]">ASHIATO Pass</p>
                <p className="font-mono text-sm font-semibold mt-0.5">
                  {visit.pass_token ?? 'PENDING APPROVAL'}
                </p>
              </div>
              <QrCode className="h-6 w-6 text-[#E8D98B]" />
            </div>
            <CardContent className="pt-6 flex flex-col items-center text-center">
              {visit.pass_token && !visit.pass_revoked ? (
                <div className="rounded-2xl border border-[var(--border-strong)] bg-white p-3.5">
                  <QRCodeSVG value={visit.pass_token} size={160} level="M" />
                </div>
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] p-4 text-xs text-[var(--text-muted)]">
                  {visit.pass_revoked
                    ? 'Pass has been revoked.'
                    : 'QR activates once your host approves this visit.'}
                </div>
              )}
              <p className="mt-4 text-xs text-[var(--text-muted)]">
                Opaque token only · Zero PII embedded
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium">
                <Smartphone className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                NFC-ready credential
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-7">
            <CardHeader>
              <div>
                <CardTitle>Pass Permissions &amp; Validity</CardTitle>
                <CardDescription>{visit.zone} · {visit.scheduled_window}</CardDescription>
              </div>
              <ShieldCheck className="h-5 w-5 text-[var(--accent-primary)]" />
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Visitor</span>
                <span className="font-medium">{visit.visitor_name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Host</span>
                <span className="font-medium">{visit.host_name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Authorized Zone</span>
                <span className="font-medium">{visit.zone}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Validity Window</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  {visit.scheduled_window}
                </span>
              </div>
              {visit.pass_expires_at && (
                <div className="flex justify-between py-2">
                  <span className="text-[var(--text-muted)]">Token Expires</span>
                  <span className="font-mono text-xs">
                    {new Date(visit.pass_expires_at).toLocaleString()}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </ApplicationShell>
  );
}
