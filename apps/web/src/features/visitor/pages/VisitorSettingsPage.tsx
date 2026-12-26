// Web route: /visitor/settings
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTheme } from '@/contexts/ThemeContext';
import { useLocale, type Locale } from '@/contexts/LocaleContext';
import { Button } from '@/components/ui/Button';

export function VisitorSettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { locale, setLocale, t } = useLocale();

  return (
    <ApplicationShell>
      <PageHeader title={t.settingsTitle} description={t.settingsDesc} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>{t.preferredLang}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <select
              aria-label="Preferred portal language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
            <p className="text-xs text-[var(--text-muted)]">
              Language preference is saved locally and applies to Visitor Registration &amp; Welcome screens.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Display &amp; Motion</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Active theme: <strong className="capitalize">{theme}</strong>
            </p>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              Toggle Light / Dark Theme
            </Button>
          </CardContent>
        </Card>
      </div>
    </ApplicationShell>
  );
}
