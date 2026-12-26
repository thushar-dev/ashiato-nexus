// Web route: /lab
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Package, Wrench } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { GlassCardBoard } from '@/components/ui/GlassCardBoard';
import { KPIStat } from '@/components/ui/KPIStat';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useAssets } from '@/hooks/useGatesyncApi';

export function LabOverviewPage() {
  const { data: assets = [], isLoading, isError, refetch } = useAssets('lab');
  const checkedOut = assets.filter((a) => a.availability === 'Checked Out').length;
  const maintenance = assets.filter((a) => a.availability === 'Maintenance' || a.condition === 'Damaged').length;
  const overdue = assets.filter((a) => a.availability === 'Overdue').length;

  return (
    <ApplicationShell>
      <PageHeader
        title="Laboratory &amp; Asset Custody"
        description="Track equipment availability separately from physical condition, issue instruments, and log returns."
        badge={<StatusBadge label="Mechatronics & Embedded Labs" tone="info" />}
        actions={
          <div className="flex gap-2">
            <Link to="/lab/checkout">
              <Button size="sm">
                <ArrowUpRight className="h-4 w-4" />
                Issue Equipment
              </Button>
            </Link>
            <Link to="/lab/returns">
              <Button size="sm" variant="outline">
                <ArrowDownLeft className="h-4 w-4" />
                Return Queue
              </Button>
            </Link>
          </div>
        }
      />

      {isLoading ? (
        <Skeleton className="h-60 w-full" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <GlassCardBoard
          boardId="lab-overview"
          items={[
            {
              id: 'lab-kpi-tracked',
              label: 'Tracked Assets',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Tracked Assets" value={assets.length} hint="Active lab register" icon={<Package className="h-5 w-5" />} accent="teal" />,
            },
            {
              id: 'lab-kpi-checkedout',
              label: 'Checked Out',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Checked Out" value={checkedOut} hint="Currently assigned" icon={<ArrowUpRight className="h-5 w-5" />} accent="nile" />,
            },
            {
              id: 'lab-kpi-overdue',
              label: 'Overdue Returns',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Overdue Returns" value={overdue} hint="Requires follow-up" icon={<ArrowDownLeft className="h-5 w-5" />} accent="lemon" />,
            },
            {
              id: 'lab-kpi-maintenance',
              label: 'Maintenance Queue',
              colSpanClass: 'col-span-12 sm:col-span-6 lg:col-span-3',
              element: <KPIStat label="Maintenance Queue" value={maintenance} hint="Flagged for service" icon={<Wrench className="h-5 w-5" />} accent="danger" />,
            },
            {
              id: 'lab-assets-list',
              label: 'Equipment Custody & Health Passports',
              colSpanClass: 'col-span-12',
              element: (
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle>Equipment Custody &amp; Health Passports</CardTitle>
                      <CardDescription>Availability status is tracked independently from physical condition.</CardDescription>
                    </div>
                    <Link to="/lab/equipment">
                      <Button variant="ghost" size="sm">Full Inventory</Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {assets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/70 p-3.5"
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {asset.name} <span className="text-xs text-[var(--text-muted)]">· {asset.lab}</span>
                          </p>
                          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                            {asset.lab} · Custodian: {asset.custodian}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge
                            label={asset.availability}
                            tone={asset.availability === 'Available' ? 'valid' : asset.availability === 'Overdue' || asset.availability === 'Maintenance' ? 'danger' : 'info'}
                          />
                          <StatusBadge
                            label={`Cond: ${asset.condition}`}
                            tone={asset.condition === 'Good' ? 'approved' : asset.condition === 'Fair' ? 'warning' : 'danger'}
                          />
                          <Link to={`/lab/equipment/${asset.id}`}>
                            <Button size="sm" variant="outline">Passport</Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ),
            },
          ]}
        />
      )}
    </ApplicationShell>
  );
}
