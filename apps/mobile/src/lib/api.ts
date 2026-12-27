// Restore mobile sessions and send requests to the configured API base URL.
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { useSyncExternalStore } from 'react';
export type MobileRole = 'visitor' | 'host' | 'security' | 'lab' | 'admin';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:8000';

const tokenCache: Partial<Record<MobileRole, string>> = {};

export async function getRoleToken(role: MobileRole): Promise<string> {
  if (tokenCache[role]) return tokenCache[role]!;
  if (role === 'visitor') throw new Error('Register a visitor first.');
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) throw new Error(`Auth failed (${res.status})`);
  const data = (await res.json()) as { access_token: string };
  tokenCache[role] = data.access_token;
  return data.access_token;
}

export async function mobileApi<T>(
  path: string,
  role: MobileRole,
  options: RequestInit = {},
): Promise<T> {
  await restoreMobileSession();
  const identity = tokenCache.visitor;
  const token = await getRoleToken(role);
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });
  if (role === 'visitor' && tokenCache.visitor !== identity) throw new Error('Visitor session changed.');
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const err = (await res.json()) as { detail?: string };
      if (err.detail) detail = err.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

const storageKey = 'ashiato-visitor-session-v2';
type MobileSession = { visitId: string; access_token: string; resume_code: string };
let activeVisitId = '';
let restored = false;
let restoring: Promise<void> | undefined;
async function saveMobileSession(value: MobileSession) {
  const text = JSON.stringify(value);
  if (Platform.OS === 'web') sessionStorage.setItem(storageKey, text);
  else await SecureStore.setItemAsync(storageKey, text);
  tokenCache.visitor = value.access_token;
  activeVisitId = value.visitId;
  restored = true;
  listeners.forEach(fn => fn());
}
export async function restoreMobileSession(): Promise<void> {
  if (restored) return;
  if (!restoring) restoring = (async () => {
    const text = Platform.OS === 'web' ? sessionStorage.getItem(storageKey) : await SecureStore.getItemAsync(storageKey);
    if (text && !restored) {
      const value = JSON.parse(text) as MobileSession;
      tokenCache.visitor = value.access_token;
      activeVisitId = value.visitId;
    }
    restored = true;
    listeners.forEach(fn => fn());
  })();
  return restoring;
}
export async function resumeMobileVisitor(code: string) {
  if (!code.trim()) throw new Error('Enter your private visitor sign-in code.');
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'visitor', resume_code: code }),
  });
  if (!response.ok) throw new Error('Invalid visitor sign-in code');
  const value = await response.json() as MobileSession;
  await saveMobileSession(value);
}
const listeners = new Set<() => void>();
export function useActiveVisitId() {
  return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => activeVisitId);
}
export async function registerMobileVisitor(payload: Record<string, string>) {
  const response = await fetch(`${API_BASE_URL}/api/v1/visitors/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Registration failed');
  const result = await response.json() as { visit: { id: string }; access_token: string; resume_code: string };
  await saveMobileSession({ visitId: result.visit.id, access_token: result.access_token, resume_code: result.resume_code });
  return result;
}
