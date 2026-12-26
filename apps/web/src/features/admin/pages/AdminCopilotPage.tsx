// Web route: /admin/copilot
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send } from 'lucide-react';
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useCopilotMutation } from '@/hooks/useGatesyncApi';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  meta?: string;
  citations?: { label: string; route: string }[];
}

const SUGGESTIONS = [
  'Which laboratory assets are overdue or in maintenance?',
  'Summarize open gate security and compliance alerts.',
  'How many visitors are currently checked in?',
];

export function AdminCopilotPage() {
  const copilot = useCopilotMutation();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Ask any operational or compliance question. Responses use role-scoped backend records via FreeLLMAPI (with deterministic offline fallback) and never grant access or alter policy.',
    },
  ]);

  const sendQuestion = async (q: string) => {
    if (!q.trim() || copilot.isPending) return;
    const text = q.trim();
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setPrompt('');
    try {
      const res = await copilot.mutateAsync(text);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: res.answer,
          meta: `${res.provider_mode} · ${res.model} · ${res.latency_ms}ms`,
          citations: res.citations,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach Copilot service.',
        },
      ]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(prompt);
  };

  return (
    <ApplicationShell>
      <PageHeader
        title="AI Compliance Copilot"
        description="Role-scoped operational Q&A and incident summarization. Never grants access or mutates policy."
        badge={<StatusBadge label="Advisory Only" tone="info" />}
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-[var(--accent-primary)]" />
              Operational Assistant
            </CardTitle>
            <CardDescription>Answers cite authorized source modules.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void sendQuestion(s)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl p-3.5 text-sm space-y-2 ${
                  m.role === 'user'
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] ml-8'
                    : 'bg-[var(--bg-page)] border border-[var(--border-subtle)] mr-8'
                }`}
              >
                <p>{m.text}</p>
                {m.citations && m.citations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.citations.map((c) => (
                      <Link
                        key={c.route}
                        to={c.route}
                        className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
                {m.meta && (
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">{m.meta}</p>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask about overdue equipment, lab compliance, or gate exceptions..."
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            />
            <Button type="submit" disabled={copilot.isPending}>
              <Send className="h-4 w-4" />
              {copilot.isPending ? 'Thinking...' : 'Ask'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </ApplicationShell>
  );
}
