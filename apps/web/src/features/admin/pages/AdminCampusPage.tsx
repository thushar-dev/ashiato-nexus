// Web route: /admin/campus
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useCampusTwin } from '@/hooks/useGatesyncApi';

export function AdminCampusPage() {
  const { data, isLoading, isError, refetch } = useCampusTwin();
  const [selectedId, setSelectedId] = useState<string>('block-c');
  const [zoom, setZoom] = useState(1);

  const zones = data?.zones ?? [];
  const selected = zones.find((z) => z.id === selectedId) ?? zones[0];

  return (
    <ApplicationShell>
      <PageHeader
        title="Campus Digital Twin"
        description="Interactive 2D campus & laboratory floorplan with live occupancy, asset counts, and compliance alerts."
        badge={<StatusBadge label="2D SVG Twin · Live DB" tone="valid" />}
        actions={
          <div className="flex items-center gap-1.5">
            <Button size="sm" variant="outline" aria-label="Zoom out map" onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}>
              <ZoomOut className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant="outline" aria-label="Zoom in map" onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}>
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setZoom(1);
                if (zones[0]) setSelectedId(zones[0].id);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <Skeleton className="h-80 w-full" />
      ) : isError || !selected ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-8">
            <CardHeader>
              <div>
                <CardTitle>Campus Zone Floorplan</CardTitle>
                <CardDescription>{data?.data_source}</CardDescription>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)]">Zoom: {Math.round(zoom * 100)}%</span>
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="overflow-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-2">
                <svg
                  viewBox="0 0 530 285"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="w-full transition-transform duration-150"
                >
                  {/* Campus pathways */}
                  <line x1="248" y1="12" x2="248" y2="272" stroke="var(--border-strong)" strokeDasharray="5 5" strokeWidth="1.5" />
                  <line x1="20" y1="142" x2="510" y2="142" stroke="var(--border-strong)" strokeDasharray="5 5" strokeWidth="1.5" />

                  {zones.map((z) => {
                    const isSelected = z.id === selected.id;
                    const hasAlerts = z.alerts > 0;
                    return (
                      <g
                        key={z.id}
                        onClick={() => setSelectedId(z.id)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Select ${z.name}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedId(z.id);
                          }
                        }}
                      >
                        <rect
                          x={z.x}
                          y={z.y}
                          width={z.w}
                          height={z.h}
                          rx={12}
                          fill={isSelected ? 'var(--accent-soft)' : 'var(--bg-surface)'}
                          stroke={isSelected ? 'var(--accent-primary)' : hasAlerts ? 'var(--danger)' : 'var(--border-strong)'}
                          strokeWidth={isSelected ? 2.5 : 1.5}
                        />
                        <text x={z.x + 14} y={z.y + 28} fontSize="11.5" fontWeight="600" fill="var(--text-primary)">
                          {z.name}
                        </text>
                        <text x={z.x + 14} y={z.y + 48} fontSize="10.5" fill="var(--text-secondary)">
                          {z.occupancy}
                        </text>
                        <text x={z.x + 14} y={z.y + 68} fontSize="10" fill={hasAlerts ? 'var(--danger)' : 'var(--accent-primary)'}>
                          {z.alerts} alert(s) · {z.assets_count} asset(s)
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <div>
                <CardTitle>{selected.name}</CardTitle>
                <CardDescription>{selected.type}</CardDescription>
              </div>
              <StatusBadge label={`${selected.alerts} alert(s)`} tone={selected.alerts > 0 ? 'danger' : 'valid'} />
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Occupancy</span>
                  <span className="font-medium">{selected.occupancy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Tracked Assets</span>
                  <span className="font-medium tabular-nums">{selected.assets_count}</span>
                </div>
              </div>

              <Link to={selected.drilldown}>
                <Button size="sm" variant="outline" className="w-full">
                  Inspect Zone Records
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      )}
    </ApplicationShell>
  );
}
