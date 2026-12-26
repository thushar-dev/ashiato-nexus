// Web route: /unauthorized
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export function UnauthorizedPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-20">
        <Card className="text-center p-8">
          <CardContent className="space-y-4 pt-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--danger)]/15 text-[var(--danger)]">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Access Denied</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Your active ASHIATO role does not have permission to view this resource or execute
              this action.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link to="/login">
                <Button>Switch Role / Sign In</Button>
              </Link>
              <Link to="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
