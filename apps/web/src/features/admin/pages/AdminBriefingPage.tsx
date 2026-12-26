// Web route: /admin/briefing
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RefreshCw, Sparkles } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { useMorningBriefing } from '@/hooks/useGatesyncApi';

export function AdminBriefingPage() {
  const [refreshCount, setRefreshCount] = useState(0);
  const { data: briefing, isLoading, isError, refetch } = useMorningBriefing(refreshCount > 0);

  return (
    <ApplicationShell>
      <PageHeader
        title="AI Morning Briefing"
        description="Daily operational summary generated from authorized campus aggregates."
        badge={
          briefing ? (
            <StatusBadge
              label={briefing.provider_mode === 'freellmapi_live' ? 'Live FreeLLMAPI' : 'Deterministic Fallback'}
              tone={briefing.provider_mode === 'freellmapi_live' ? 'valid' : 'info'}
            />
          ) : undefined
        }
        actions={
          <Button size="sm" variant="outline" onClick={() => setRefreshCount((c) => c + 1)}>
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate Briefing
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-72 max-w-3xl" />
      ) : isError || !briefing ? (
        <ErrorState onRetry={() => refetch()} />
      ) : (
        <Card className="max-w-3xl">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                Morning Operational Summary
              </CardTitle>
              <CardDescription className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(briefing.generated_at).toLocaleString()}
                </span>
                <span>· Model: <code className="font-mono">{briefing.model}</code></span>
                <span>· {briefing.cached ? 'Cached' : `${briefing.latency_ms}ms`}</span>
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p className="text-[var(--text-primary)] leading-relaxed">{briefing.summary}</p>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2">
              <p className="font-semibold text-[var(--text-primary)]">Verified Facts (Backend Aggregates)</p>
              <ul className="list-disc pl-5 space-y-1 text-[var(--text-secondary)]">
                {briefing.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--lemon)]/60 bg-[var(--highlight-soft)] p-4 space-y-2.5">
              <p className="font-semibold text-[var(--text-primary)]">Recommended Priority Actions</p>
              <div className="flex flex-wrap gap-2">
                {briefing.recommendations.map((rec) => (
                  <Link key={rec.route} to={rec.route}>
                    <Button size="sm" variant="outline">
                      {rec.title}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)]">{briefing.advisory_notice}</p>
          </CardContent>
        </Card>
      )}
    </ApplicationShell>
  );
}
