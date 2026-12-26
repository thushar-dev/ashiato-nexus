// Web route: /visitor/checklist/:id?
import { useVisitorSession } from '@/lib/visitorSession';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAcknowledgeChecklist, useVisitDetail } from '@/hooks/useGatesyncApi';

const ITEMS = [
  'Closed-toe footwear and ESD wrist strap worn inside laboratory zone',
  'Emergency eyewash and Class-1 laser boundary briefed by lab staff',
  'No unapproved external storage media connected to lab test benches',
];

export function VisitorChecklistPage() {
  const { id: paramId } = useParams();
  const session = useVisitorSession();
  const id = paramId || session?.visitId || '';
  const { data: visit } = useVisitDetail(id, 'visitor');
  const ack = useAcknowledgeChecklist();
  const [selection, setSelection] = useState<{ id: string; values: boolean[] }>({ id, values: [false, false, false] });
  const checked = selection.id === id ? selection.values : [false, false, false];

  const allDone = checked.every(Boolean);
  const completed = Boolean(visit?.checklist_completed);

  const submit = () => {
    const selected = ITEMS.filter((_, idx) => checked[idx]);
    ack.mutate({ visitId: id, items: selected });
  };

  return (
    <ApplicationShell>
      <PageHeader
        title={`Laboratory Safety Checklist · ${id}`}
        description="Required safety acknowledgements prior to laboratory equipment issue."
        badge={
          <StatusBadge
            label={completed ? 'Acknowledged' : allDone ? 'Ready to Submit' : 'Pending'}
            tone={completed ? 'valid' : 'pending'}
          />
        }
      />

      {!visit && <p role="status">Select your visit from Visitor History, or register a visit to complete its checklist.</p>}
      {ack.isError && <p role="alert">{ack.error.message}</p>}
      <Card className="max-w-2xl">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[var(--accent-primary)]" />
              Laboratory Compliance
            </CardTitle>
            <CardDescription>
              Acknowledging records a timestamped compliance event on your visit.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {ITEMS.map((item, i) => (
            <label
              key={item}
              className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() =>
                  setSelection({ id, values: checked.map((v, idx) => idx === i ? !v : v) })
                }
                className="mt-0.5 h-4 w-4 accent-[var(--teal)]"
              />
              <span className="text-sm text-[var(--text-primary)]">{item}</span>
            </label>
          ))}
          <div className="pt-2 flex items-center gap-3">
            <Button disabled={!visit || !allDone || ack.isPending || completed} onClick={submit}>
              {completed
                ? 'Checklist Acknowledged'
                : ack.isPending
                  ? 'Saving...'
                  : 'Confirm & Record Acknowledgement'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
