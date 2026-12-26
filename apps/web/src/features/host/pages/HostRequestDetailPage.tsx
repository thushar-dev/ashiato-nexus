// Web route: /host/requests/:id
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, QrCode, X } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useApproveVisit, useRejectVisit, useVisitDetail } from '@/hooks/useGatesyncApi';

export function HostRequestDetailPage() {
  const { id = 'VST-2026-091' } = useParams();
  const navigate = useNavigate();
  const { data: visit, isLoading, isError, refetch } = useVisitDetail(id, 'host');
  const approve = useApproveVisit();
  const reject = useRejectVisit();

  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState('');

  return (
    <ApplicationShell>
      <PageHeader
        title={`Request Detail · ${id}`}
        description="Verify visitor purpose, laboratory scope, and safety requirements before issuing a Digital Passport."
        badge={
          visit ? (
            <StatusBadge
              label={visit.status}
              tone={visit.status === 'Pending' ? 'pending' : visit.status === 'Rejected' ? 'danger' : 'valid'}
            />
          ) : undefined
        }
      />

      {isLoading ? (
        <Skeleton className="h-64 max-w-3xl" />
      ) : isError || !visit ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <Card className="max-w-3xl">
          <CardHeader>
            <div>
              <CardTitle>{visit.visitor_name}</CardTitle>
              <CardDescription>{visit.organization}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--bg-page)] p-3 border border-[var(--border-subtle)]">
                <p className="text-xs text-[var(--text-muted)]">Purpose</p>
                <p className="font-medium mt-0.5">{visit.purpose}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-page)] p-3 border border-[var(--border-subtle)]">
                <p className="text-xs text-[var(--text-muted)]">Requested Zone</p>
                <p className="font-medium mt-0.5">{visit.zone}</p>
              </div>
            </div>

            {visit.pass_token && (
              <div className="rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] p-3.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium">
                  Opaque Pass Issued: <code className="font-mono font-semibold">{visit.pass_token}</code>
                </span>
                <Link to={`/visitor/pass/${visit.id}`}>
                  <Button size="sm" variant="outline">
                    <QrCode className="h-3.5 w-3.5" />
                    View QR Pass
                  </Button>
                </Link>
              </div>
            )}

            {visit.rejection_reason && (
              <div className="rounded-xl border border-[var(--danger)]/35 bg-[var(--danger)]/10 p-3 text-xs">
                Rejection Reason: {visit.rejection_reason}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                disabled={approve.isPending || visit.status === 'Approved' || visit.status === 'Checked In'}
                onClick={() => approve.mutate({ visitId: visit.id, role: 'host' })}
              >
                <Check className="h-4 w-4" />
                {approve.isPending ? 'Approving...' : 'Approve Visit & Issue Pass'}
              </Button>
              <Button
                variant="danger"
                disabled={reject.isPending || visit.status === 'Rejected'}
                onClick={() => setRejectOpen(true)}
              >
                <X className="h-4 w-4" />
                Reject with Reason
              </Button>
              <Button variant="outline" onClick={() => navigate('/host/requests')}>
                Back to Inbox
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject Visit Request"
        description="A reason is required and recorded in the audit trail."
      >
        <div className="space-y-4">
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Specify why this visit cannot be approved..."
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] p-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={reason.trim().length < 3 || reject.isPending}
              onClick={async () => {
                await reject.mutateAsync({ visitId: id, reason: reason.trim(), role: 'host' });
                setRejectOpen(false);
              }}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </ApplicationShell>
  );
}
