// Web route: /lab/inspections/:assetId
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useReturnAsset } from '@/hooks/useGatesyncApi';

export function LabInspectionPage() {
  const { assetId = 'AST-402' } = useParams();
  const navigate = useNavigate();
  const returnAsset = useReturnAsset();
  const [condition, setCondition] = useState<'Good' | 'Fair' | 'Damaged'>('Good');
  const [notes, setNotes] = useState('');

  const handleReturn = async () => {
    await returnAsset.mutateAsync({
      assetId,
      condition,
      notes: notes.trim() || `Returned in ${condition} condition.`,
    });
    navigate(`/lab/equipment/${assetId}`);
  };

  return (
    <ApplicationShell>
      <PageHeader
        title={`Condition Inspection · ${assetId}`}
        description="Human-confirmed after-return inspection. Flagging Damaged automatically creates a maintenance ticket and critical alert."
        badge={<StatusBadge label={condition} tone={condition === 'Good' ? 'valid' : condition === 'Fair' ? 'warning' : 'danger'} />}
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle>After-Return Inspection</CardTitle>
            <CardDescription>Stored separately from pre-checkout inspection.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">Physical Condition</label>
            <div className="flex gap-2">
              {(['Good', 'Fair', 'Damaged'] as const).map((c) => (
                <Button
                  key={c}
                  size="sm"
                  variant={condition === c ? 'primary' : 'outline'}
                  onClick={() => setCondition(c)}
                >
                  {c}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="insp-notes" className="block text-xs font-medium mb-1.5">
              Inspection &amp; Damage Notes *
            </label>
            <textarea
              id="insp-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record calibration state, housing wear, or missing accessories..."
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] p-3 text-sm"
            />
          </div>

          {returnAsset.isError && (
            <p role="alert" className="text-xs text-[var(--danger)]">
              {returnAsset.error.message}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled
              title="Inspection photo upload requires configured object storage"
            >
              <Camera className="h-4 w-4" />
              Attach Photo (Unavailable)
            </Button>
            <Button disabled={returnAsset.isPending} onClick={() => void handleReturn()}>
              {returnAsset.isPending ? 'Recording Return...' : 'Complete Return & Inspection'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
