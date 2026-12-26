// Web route: /login
import { API_BASE_URL } from '@/lib/api';
import { setVisitorSession, type VisitorSession } from '@/lib/visitorSession';
import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Shield } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DEMO_USERS, ROLE_HOME_ROUTE, useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types/gatesync';

const ROLES: UserRole[] = ['visitor', 'host', 'security', 'lab', 'admin'];

export function LoginPage() {
  const { signInAsRole } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState(DEMO_USERS.admin.email);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(DEMO_USERS[role].email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (selectedRole === 'visitor') {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'visitor', resume_code: code.trim() || null }),
        });
        if (!response.ok) throw new Error('Visitor sign-in failed. Check your private code.');
        const result = await response.json() as VisitorSession;
        await qc.cancelQueries(); qc.clear();
        setVisitorSession(result);
      } catch (err) { setError(err instanceof Error ? err.message : 'Sign-in failed'); return; }
    }
    signInAsRole(selectedRole);
    navigate(ROLE_HOME_ROUTE[selectedRole]);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <Card className="md:col-span-7">
            <CardHeader>
              <div>
                <CardTitle className="text-xl">Sign in to ASHIATO</CardTitle>
                <CardDescription>
                  Select a campus role workspace below using demo access credentials.
                </CardDescription>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                <Shield className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Demo Workspace Role
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ROLES.map((role) => {
                      const u = DEMO_USERS[role];
                      const active = selectedRole === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleRoleSelect(role)}
                          className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {u.roleLabel}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] truncate">{u.name}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    Account Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={selectedRole !== 'visitor'}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>

                {selectedRole === 'visitor' && <label>Private visitor sign-in code (leave blank for a new session)
                  <input type="password" value={code} onChange={e => setCode(e.target.value)} autoComplete="off" className="w-full rounded-xl border p-3" />
                </label>}
                {error && <p role="alert">{error}</p>}
                <Button type="submit" size="lg" className="w-full">
                  Enter {DEMO_USERS[selectedRole].roleLabel} Workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="md:col-span-5">
            <CardHeader>
              <div>
                <CardTitle className="text-base">Server-Enforced Access</CardTitle>
                <CardDescription>Role boundaries apply on every endpoint</CardDescription>
              </div>
              <KeyRound className="h-5 w-5 text-[var(--text-muted)]" />
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p>
                Each sign-in issues a role-scoped JWT verified by the backend API. Visitors cannot
                approve their own requests, security officers cannot alter campus policies, and
                laboratory checkouts enforce safety acknowledgements.
              </p>
              <p className="text-[var(--text-muted)]">
                Demo Access is intended for campus evaluation and walkthroughs.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
