// Web route: /admin/settings
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/Button';
import { useAiStatus } from '@/hooks/useGatesyncApi';

export function AdminSettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { data: aiStatus } = useAiStatus();

  return (
    <ApplicationShell>
      <PageHeader
        title="System Settings &amp; Integrations"
        description="Platform configuration, theme preferences, and server-side FreeLLMAPI adapter diagnostics."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>FreeLLMAPI Adapter</CardTitle>
              <CardDescription>Server-side only · Keys never exposed to browser</CardDescription>
            </div>
            <StatusBadge
              label={aiStatus?.reachable ? 'Connected' : 'Offline Fallback'}
              tone={aiStatus?.reachable ? 'valid' : 'info'}
            />
          </CardHeader>
          <CardContent className="text-xs text-[var(--text-secondary)] space-y-1.5">
            <p>Base URL: <code className="font-mono">{aiStatus?.base_url ?? 'http://localhost:3001/v1'}</code></p>
            <p>Configured Model: <code className="font-mono">{aiStatus?.configured_model ?? 'auto'}</code></p>
            <p>{aiStatus?.note ?? 'Checking provider status...'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Light / Dark theme preference</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">Current theme: <strong className="capitalize">{theme}</strong></p>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              Toggle Theme
            </Button>
          </CardContent>
        </Card>
      </div>
    </ApplicationShell>
  );
}
