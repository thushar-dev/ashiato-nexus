// Web route: /lab/equipment/:assetId
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ClipboardCheck, QrCode } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useAssetDetail } from '@/hooks/useGatesyncApi';

export function LabAssetDetailPage() {
  const { assetId = 'AST-402' } = useParams();
  const { data, isLoading, isError, refetch } = useAssetDetail(assetId);

  const asset = data?.asset;

  return (
    <ApplicationShell>
      <PageHeader
        title={`Asset Health Passport · ${assetId}`}
        description={asset?.name ?? 'Loading equipment passport...'}
        badge={
          asset ? (
            <StatusBadge
              label={asset.condition}
              tone={asset.condition === 'Good' ? 'valid' : asset.condition === 'Fair' ? 'warning' : 'danger'}
            />
          ) : undefined
        }
        actions={
          <Link to={`/lab/inspections/${assetId}`}>
            <Button size="sm">
              <ClipboardCheck className="h-4 w-4" />
              Record Return Inspection
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : isError || !asset ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <Card className="md:col-span-5">
            <CardHeader>
              <div>
                <CardTitle>QR Identity &amp; Custody</CardTitle>
                <CardDescription>{asset.qr_code}</CardDescription>
              </div>
              <QrCode className="h-5 w-5 text-[var(--accent-primary)]" />
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-center">
                <div className="rounded-xl border border-[var(--border-strong)] bg-white p-3">
                  <QRCodeSVG value={asset.qr_code} size={116} />
                </div>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Laboratory</span>
                <span className="font-medium">{asset.lab}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Custodian</span>
                <span className="font-medium">{asset.custodian}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[var(--border-subtle)]">
                <span className="text-[var(--text-muted)]">Availability</span>
                <StatusBadge label={asset.availability} tone="info" />
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[var(--text-muted)]">Assigned Visit</span>
                <span className="font-mono text-xs">{asset.assigned_visit_id ?? 'None'}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-7">
            <CardHeader>
              <div>
                <CardTitle>Inspection &amp; Maintenance Trail</CardTitle>
                <CardDescription>Before-checkout and after-return inspections stored separately</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-[var(--text-secondary)]">
              {data.inspections.map((insp) => (
                <div key={insp.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {insp.stage.toUpperCase()} · {insp.condition}
                    </span>
                    <span>{insp.inspector_name}</span>
                  </div>
                  <p className="mt-1">{insp.notes}</p>
                </div>
              ))}
              {data.maintenance_tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-[var(--danger)]/35 bg-[var(--danger)]/10 p-3">
                  <p className="font-semibold text-[var(--text-primary)]">
                    Ticket {t.id} · {t.priority} ({t.status})
                  </p>
                  <p className="mt-0.5">{t.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </ApplicationShell>
  );
}
