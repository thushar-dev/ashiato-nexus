// Used by AuthContext.tsx, LoginPage.tsx, VisitorChecklistPage.tsx and other modules.
import { useSyncExternalStore } from 'react';
import type { DemoUser } from '@/types/gatesync';

export interface VisitorSession {
  access_token: string;
  resume_code: string;
  user: { id: string; name: string; email: string; role: string; role_label: string; department: string; badge_code: string };
  visitId?: string;
  registrationId?: string;
}
const key = 'ashiato-visitor-session-v2';
function restore(): VisitorSession | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(key) || 'null') as VisitorSession | null;
    return value?.user?.id && value.access_token ? value : null;
  } catch { return null; }
}
let session = restore();
const listeners = new Set<() => void>();
export const getVisitorSession = () => session;
export function setVisitorSession(value: VisitorSession | null) {
  session = value;
  if (value) sessionStorage.setItem(key, JSON.stringify(value));
  else sessionStorage.removeItem(key);
  // Migrate only obsolete identity keys; never clear unrelated browser storage.
  sessionStorage.removeItem('ashiato_active_visit_id');
  sessionStorage.removeItem('ashiato_active_attendee_id');
  listeners.forEach(fn => fn());
}
export function useVisitorSession() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, getVisitorSession);
}
export function visitorUser(value: VisitorSession): DemoUser {
  return { ...value.user, role: 'visitor', roleLabel: value.user.role_label, badgeCode: value.user.badge_code };
}
export function identityLog(stage: string, ids: Record<string, string | undefined>) {
  if (import.meta.env.DEV && import.meta.env.VITE_IDENTITY_DEBUG === '1') console.debug('[identity]', stage, ids);
}
