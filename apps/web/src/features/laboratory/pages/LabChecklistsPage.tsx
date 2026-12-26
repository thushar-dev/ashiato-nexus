// Web route: /lab/checklists
import React, { useState } from 'react';
import { CheckCircle2, ClipboardCheck, X } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  useChecklistSubmissions,
  useChecklistTemplates,
  useSubmitChecklistTemplate,
} from '@/hooks/useGatesyncApi';
import type { ApiChecklistTemplate } from '@/lib/api';

export function LabChecklistsPage() {
  const { data: templates = [], isLoading, error } = useChecklistTemplates('lab');
  const { data: submissions = [] } = useChecklistSubmissions('lab');
  const submitChecklist = useSubmitChecklistTemplate('lab');

  const [activeTemplate, setActiveTemplate] = useState<ApiChecklistTemplate | null>(null);
  const [targetType, setTargetType] = useState<'attendee' | 'visit' | 'asset' | 'activity'>('visit');
  const [targetId, setTargetId] = useState('VST-2026-084');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openTemplate = (tpl: ApiChecklistTemplate) => {
    setActiveTemplate(tpl);
    setCheckedIds([]);
    setSubmitMessage(null);
  };

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTemplate || !targetId.trim()) return;
    setSubmitMessage(null);
    try {
      await submitChecklist.mutateAsync({
        templateId: activeTemplate.id,
        target_type: targetType,
        target_id: targetId.trim(),
        completed_item_ids: checkedIds,
      });
      setSubmitMessage({
        type: 'success',
        text: `Checklist "${activeTemplate.name}" submitted for ${targetType} ${targetId.trim()}.`,
      });
    } catch (err) {
      setSubmitMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Checklist submission failed.',
      });
    }
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="Safety Checklist Templates"
        description="Mandatory acknowledgements enforced before laboratory entry or asset checkout."
      />

      {isLoading && <p className="text-sm text-[var(--text-secondary)]">Loading checklist templates...</p>}
      {error && (
        <p className="text-sm text-red-400">
          Failed to load templates: {error instanceof Error ? error.message : 'Unknown error'}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {templates.map((t) => (
          <Card
            key={t.id}
            className="cursor-pointer hover:border-[var(--accent-primary)]/50 transition-colors"
            onClick={() => openTemplate(t)}
          >
            <CardHeader>
              <CardTitle className="text-base">{t.name}</CardTitle>
              <StatusBadge label={t.status} tone="valid" />
            </CardHeader>
            <CardContent className="text-xs text-[var(--text-secondary)] space-y-2">
              <p>
                Template ID: <span className="font-mono">{t.id}</span> · {t.items.length} items
              </p>
              <p className="text-[var(--text-muted)]">Zone: {t.zone}</p>
              <Button size="sm" variant="outline" className="w-full mt-2">
                <ClipboardCheck className="h-3.5 w-3.5" />
                Open &amp; Complete Checklist
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {activeTemplate && (
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>{activeTemplate.name}</CardTitle>
              <CardDescription>
                {activeTemplate.id} · {activeTemplate.zone}
              </CardDescription>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setActiveTemplate(null)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Target Type
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value as 'attendee' | 'visit' | 'asset' | 'activity')}
                    className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="visit">Visit Request</option>
                    <option value="attendee">Event Attendee</option>
                    <option value="asset">Lab Equipment / Asset</option>
                    <option value="activity">Lab Activity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Target ID
                  </label>
                  <input
                    type="text"
                    required
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    placeholder="e.g. VST-2026-084 or AST-402"
                    className="w-full h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm font-mono text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {activeTemplate.items.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checkedIds.includes(item.id)}
                      onChange={() => toggleItem(item.id)}
                      className="h-4 w-4 accent-[var(--accent-primary)]"
                    />
                    <span className="flex-1">{item.label}</span>
                    {item.required && <StatusBadge label="Mandatory" tone="pending" />}
                  </label>
                ))}
              </div>

              {submitMessage && (
                <div
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    submitMessage.type === 'success'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/40 bg-red-500/10 text-red-300'
                  }`}
                >
                  {submitMessage.text}
                </div>
              )}

              <Button type="submit" disabled={submitChecklist.isPending}>
                <CheckCircle2 className="h-4 w-4" />
                Submit Safety Acknowledgement
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Checklist Submissions</CardTitle>
          <CardDescription>Persisted safety acknowledgements linked to visits, attendees, and assets.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-xs flex items-center justify-between gap-2"
            >
              <div>
                <p className="font-medium text-sm text-[var(--text-primary)]">{sub.template_name}</p>
                <p className="text-[var(--text-secondary)]">
                  Target: <span className="font-mono">{sub.target_type}:{sub.target_id}</span> · By {sub.submitted_by_name}
                </p>
              </div>
              <span className="text-[var(--text-muted)] font-mono">
                {new Date(sub.submitted_at).toLocaleString()}
              </span>
            </div>
          ))}
          {submissions.length === 0 && (
            <p className="text-xs text-[var(--text-muted)]">No checklist submissions recorded yet.</p>
          )}
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
