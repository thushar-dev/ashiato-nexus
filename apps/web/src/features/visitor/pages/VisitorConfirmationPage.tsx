// Web route: /visitor/confirmation/:id?
import { useVisitorSession } from '@/lib/visitorSession';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Route } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function VisitorConfirmationPage() {
  const { id = '' } = useParams();
  const session = useVisitorSession();

  return (
    <ApplicationShell>
      <PageHeader
        title="Registration Submitted"
        description="Your visit request is awaiting host review."
        badge={<StatusBadge label="Pending Host Approval" tone="pending" />}
      />

      <Card className="max-w-2xl">
        <CardContent className="pt-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Request Recorded</h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                Your Digital Passport QR will activate automatically once your host approves the
                appointment window and authorized zones.
              </p>
            </div>
          </div>

          {session?.visitId === id && <p>Save your private visitor sign-in code to return after logout: <code>{session.resume_code}</code></p>}
          <div className="flex flex-wrap gap-3">
            <Link to={`/visitor/journey/${id}`}>
              <Button>
                <Route className="h-4 w-4" />
                Track NextStep Journey
              </Button>
            </Link>
            <Link to="/visitor">
              <Button variant="outline">Back to Visitor Home</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
