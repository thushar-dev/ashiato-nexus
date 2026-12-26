// Web route: /admin/reports
import { useState } from 'react';
import { Download, FileBarChart } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useOperationalReportMutation } from '@/hooks/useGatesyncApi';

const REPORT_TYPES = [
  { id: 'daily_operations', title: 'Daily Campus Visitor & Gate Summary', scope: 'All Gates · Today' },
  { id: 'asset_custody', title: 'Laboratory Asset Custody & Damage Audit', scope: '4 Labs · Live DB' },
  { id: 'compliance_exceptions', title: 'Compliance Exceptions & SLA Turnaround', scope: 'Campus-wide · Live DB' },
];

export function AdminReportsPage() {
  const reportMut = useOperationalReportMutation();
  const [draft, setDraft] = useState<{
    title: string;
    markdown: string;
    provider_mode: string;
    model: string;
  } | null>(null);

  const generate = async (typeId: string) => {
    const res = await reportMut.mutateAsync(typeId);
    setDraft(res);
  };

  const downloadMarkdown = () => {
    if (!draft) return;
    const blob = new Blob([draft.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="Operational Reports"
        description="Structured compliance and operational drafts generated from verified backend data for human review."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {REPORT_TYPES.map((rep) => (
          <Card key={rep.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileBarChart className="h-4 w-4 text-[var(--accent-primary)]" />
                {rep.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-[var(--text-muted)]">{rep.scope}</p>
              <Button
                size="sm"
                variant="outline"
                disabled={reportMut.isPending}
                onClick={() => void generate(rep.id)}
              >
                {reportMut.isPending ? 'Drafting...' : 'Generate Draft'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {draft && (
        <Card className="max-w-3xl">
          <CardHeader>
            <div>
              <CardTitle>{draft.title}</CardTitle>
              <CardDescription>
                Mode: {draft.provider_mode} · Model: {draft.model}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge label="Draft for Review" tone="pending" />
              <Button size="sm" onClick={downloadMarkdown}>
                <Download className="h-3.5 w-3.5" />
                Export .md
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 font-mono text-xs text-[var(--text-primary)]">
              {draft.markdown}
            </pre>
          </CardContent>
        </Card>
      )}
    </ApplicationShell>
  );
}
