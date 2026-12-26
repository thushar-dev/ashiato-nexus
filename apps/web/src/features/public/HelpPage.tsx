// Web route: /help
import { Link } from 'react-router-dom';
import { Accessibility, Keyboard, Languages, QrCode } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function HelpPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
              Help &amp; Accessibility
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Inclusive guidance for visitors, security officers, and campus staff.
            </p>
          </div>
          <Link to="/visitor/register">
            <Button variant="outline" size="sm">
              Go to Registration
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Languages className="h-4 w-4 text-[var(--accent-primary)]" />
                Multilingual Support
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-secondary)]">
              Visitor registration and welcome screens support English, Kannada, and Hindi, with
              manual entry always available alongside optional voice assistance.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Keyboard className="h-4 w-4 text-[var(--accent-primary)]" />
                Keyboard Navigation
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-secondary)]">
              Press <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">Ctrl+K</kbd> or{' '}
              <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs">Cmd+K</kbd> inside any
              portal to open Quick Search. Every interactive control displays a visible focus ring.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Accessibility className="h-4 w-4 text-[var(--accent-primary)]" />
                Reduced Motion &amp; Contrast
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-secondary)]">
              ASHIATO respects <code className="font-mono text-xs">prefers-reduced-motion</code>{' '}
              and pairs status colors with explicit icons and text labels.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <QrCode className="h-4 w-4 text-[var(--accent-primary)]" />
                QR &amp; Manual Pass Fallback
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[var(--text-secondary)]">
              If a camera or NFC reader is unavailable at the gate, security officers can look up
              the opaque pass token manually.
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
