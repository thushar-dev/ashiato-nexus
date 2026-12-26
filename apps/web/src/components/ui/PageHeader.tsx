// Used by AdminAlertsPage.tsx, AdminApprovalsPage.tsx, AdminAssetsPage.tsx and other modules.
import React from 'react';
import { Info } from 'lucide-react';
import { PREVIEW_DATA_LABEL } from '@/data/previewData';

export function PreviewBanner({ note = PREVIEW_DATA_LABEL }: { note?: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nile)]/45 bg-[var(--nile)]/15 px-3.5 py-2 text-xs text-[var(--text-secondary)]">
      <Info className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
      <span>{note}</span>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  badge,
  actions,
  showPreviewBanner = false,
}: {
  title: string;
  description: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  showPreviewBanner?: boolean;
}) {
  return (
    <div className="space-y-3 mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.055em] leading-[1.06] text-[var(--text-primary)]">
              {title}
            </h1>
            {badge}
          </div>
          <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] max-w-2xl">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {showPreviewBanner && <PreviewBanner />}
    </div>
  );
}
