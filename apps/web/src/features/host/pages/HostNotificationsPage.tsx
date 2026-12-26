// Web route: /host/notifications
import { Bell } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';

const NOTIFS = [
  { id: 'N-1', title: 'New visit request VST-2026-091 from Karthik Subramanian', time: '10 mins ago', tone: 'pending' as const },
  { id: 'N-2', title: 'Ananya Rao checked in at North Gate for Mechatronics Lab 204', time: '4 hours ago', tone: 'valid' as const },
];

export function HostNotificationsPage() {
  return (
    <ApplicationShell>
      <PageHeader
        title="Notifications"
        description="Arrival alerts, approval reminders, and lab compliance updates."
        showPreviewBanner
      />
      <div className="space-y-3 max-w-2xl">
        {NOTIFS.map((n) => (
          <Card key={n.id}>
            <CardContent className="pt-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <Bell className="h-4 w-4 mt-1 text-[var(--accent-primary)]" />
                <div>
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{n.time}</p>
                </div>
              </div>
              <StatusBadge label={n.tone === 'pending' ? 'Action' : 'Info'} tone={n.tone} />
            </CardContent>
          </Card>
        ))}
      </div>
    </ApplicationShell>
  );
}
