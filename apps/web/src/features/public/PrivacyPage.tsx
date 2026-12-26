// Web route: /privacy
import { ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Privacy Notice</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            How ASHIATO protects visitor identity, pass credentials, and operational records.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
              Opaque QR &amp; NFC Credentials
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
            <p>
              Digital Pass QR codes and NFC tags store only an opaque, random, time-bound, and
              revocable token. Personal details such as phone numbers, email addresses, and visit
              notes are never encoded directly into QR payloads or URLs.
            </p>
            <p>
              Role-based access control restricts visibility: gate security officers see only
              verification status and authorized zone scope, while audit logs record all sensitive
              actions without storing secrets.
            </p>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
