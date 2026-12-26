// Web route: /admin/policies
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function AdminPoliciesPage() {
  const [maxHours, setMaxHours] = useState(8);
  const [requireChecklist, setRequireChecklist] = useState(true);

  return (
    <ApplicationShell>
      <PageHeader
        title="Policy Simulator"
        description="Preview the operational impact of rule changes. Simulations never silently mutate live campus policy."
        badge={<StatusBadge label="Dry-Run Preview" tone="pending" />}
        showPreviewBanner
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[var(--accent-primary)]" />
              Rule Parameters (Simulation Only)
            </CardTitle>
            <CardDescription>Adjust constraints to estimate pass and checkout impact</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <label htmlFor="max-hours" className="block text-xs font-medium mb-1">
              Max Visitor Pass Window: <strong>{maxHours} hours</strong>
            </label>
            <input
              id="max-hours"
              type="range"
              min={2}
              max={12}
              value={maxHours}
              onChange={(e) => setMaxHours(Number(e.target.value))}
              className="w-full accent-[var(--teal)]"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={requireChecklist}
              onChange={(e) => setRequireChecklist(e.target.checked)}
              className="h-4 w-4 accent-[var(--teal)]"
            />
            <span>Require lab safety checklist before equipment checkout</span>
          </label>

          <div className="rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)] p-3.5 text-xs text-[var(--text-secondary)]">
            Simulated impact: {maxHours < 6 ? '2 active multi-session visits would require renewal.' : 'All current scheduled visits fit within window.'}{' '}
            Checklist enforcement is {requireChecklist ? 'ON' : 'OFF (not recommended)'}.
          </div>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
