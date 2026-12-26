// Web route: /visitor/register
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Languages, Mic, Send } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useCreateVisit } from '@/hooks/useGatesyncApi';
import { useLocale, type Locale } from '@/contexts/LocaleContext';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

export function VisitorRegisterPage() {
  const navigate = useNavigate();
  const createVisit = useCreateVisit();
  const { locale, setLocale, t } = useLocale();
  const [visitorName, setVisitorName] = useState('');
  const [organization, setOrganization] = useState('');
  const [zone, setZone] = useState('Block C · Mechatronics Lab 204');
  const [purpose, setPurpose] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const startVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNote(t.voiceUnsupported);
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = locale === 'kn' ? 'kn-IN' : locale === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      setListening(true);
      setVoiceNote(null);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setPurpose((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onerror = () => {
        setListening(false);
        setVoiceNote(t.voiceUnsupported);
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      setVoiceNote(t.voiceUnsupported);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    const trimmedName = visitorName.trim();
    const trimmedOrg = organization.trim();
    const trimmedPurpose = purpose.trim();
    if (trimmedName.length < 2) {
      setValidationError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (trimmedOrg.length < 2) {
      setValidationError('Please enter your organization (at least 2 characters).');
      return;
    }
    if (trimmedPurpose.length < 4) {
      setValidationError('Please describe the purpose of your visit (at least 4 characters).');
      return;
    }
    try {
      const created = await createVisit.mutateAsync({
        visitor_name: trimmedName,
        organization: trimmedOrg,
        host_user_id: 'usr-hst-01',
        purpose: trimmedPurpose,
        zone,
        scheduled_window: 'Today, 15:00 – 18:00 IST',
        language: locale,
      });
      navigate(`/visitor/confirmation/${created.id}`);
    } catch {
      // error is displayed via createVisit.isError
    }
  };

  return (
    <ApplicationShell>
      <PageHeader
        title={t.regTitle}
        description={t.regDesc}
        badge={<StatusBadge label="Live Backend" tone="valid" />}
        actions={
          <div className="flex items-center gap-2">
            <Languages className="h-4 w-4 text-[var(--text-muted)]" />
            <select
              aria-label="Registration language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        }
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <div>
            <CardTitle>{t.formHeading}</CardTitle>
            <CardDescription>
              Submitting routes to your host for approval before a time-bound QR passport is issued.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={startVoice} disabled={listening}>
            <Mic className="h-4 w-4" />
            {listening ? t.voiceListening : t.voiceReady}
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {voiceNote && (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                {voiceNote}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="vis-name" className="block text-xs font-medium mb-1.5">
                  {t.fullName}
                </label>
                <input
                  id="vis-name"
                  required
                  minLength={2}
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="e.g. Kiran Shetty"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="vis-org" className="block text-xs font-medium mb-1.5">
                  {t.organization}
                </label>
                <input
                  id="vis-org"
                  required
                  minLength={2}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. Deccan Robotics"
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vis-zone" className="block text-xs font-medium mb-1.5">
                {t.zone}
              </label>
              <select
                id="vis-zone"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              >
                <option>Block C · Mechatronics Lab 204</option>
                <option>Block B · Embedded Lab 102</option>
                <option>Power Electronics Lab</option>
                <option>Admin Wing · Seminar Hall 1</option>
              </select>
            </div>

            <div>
              <label htmlFor="vis-purpose" className="block text-xs font-medium mb-1.5">
                {t.purpose}
              </label>
              <textarea
                id="vis-purpose"
                required
                minLength={4}
                rows={3}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Describe the meeting, lab inspection, or equipment calibration..."
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>

            {(validationError || createVisit.isError) && (
              <p
                role="alert"
                className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/10 px-3 py-2 text-xs font-medium text-[var(--danger)]"
              >
                {validationError ?? createVisit.error?.message}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 scroll-mb-32">
              <Button type="submit" disabled={createVisit.isPending}>
                <Send className="h-4 w-4" />
                {createVisit.isPending ? 'Submitting...' : t.submitBtn}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
