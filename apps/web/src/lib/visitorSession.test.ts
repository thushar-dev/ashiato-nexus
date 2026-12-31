// Regression checks for visitor session handling.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  const values = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const person = (id: string) => ({ access_token: `test-${id}`, resume_code: 'test-code', user: { id, name: id, email: '', role: 'visitor', role_label: 'Visitor', department: '', badge_code: id } });

describe('visitor requests fail closed and cannot restore stale identity', () => {
  it('ignores obsolete visitor IDs and preserves unrelated storage', async () => {
    sessionStorage.setItem('ashiato_active_visit_id', 'legacy-other-visit');
    sessionStorage.setItem('unrelated-setting', 'keep');
    const store = await import('./visitorSession');
    expect(store.getVisitorSession()).toBeNull();
    store.setVisitorSession(person('sunil'));
    expect(sessionStorage.getItem('ashiato_active_visit_id')).toBeNull();
    expect(sessionStorage.getItem('unrelated-setting')).toBe('keep');
    store.setVisitorSession(null);
    expect(sessionStorage.getItem('ashiato-visitor-session-v2')).toBeNull();
  });
  it.each([
    ['malformed JSON', '{'],
    ['missing user ID', JSON.stringify(person(''))],
    ['missing token', JSON.stringify({ user: person('guest').user })],
  ])('ignores stored sessions with %s', async (_, stored) => {
    sessionStorage.setItem('ashiato-visitor-session-v2', stored);
    const store = await import('./visitorSession');
    expect(store.getVisitorSession()).toBeNull();
  });

  it('restores the exact persisted account on reload', async () => {
    const store = await import('./visitorSession');
    store.setVisitorSession({ ...person('rahul'), visitId: 'visit-rahul', registrationId: 'reg-rahul' });
    vi.resetModules();
    const restored = await import('./visitorSession');
    expect(restored.getVisitorSession()?.user.id).toBe('rahul');
    expect(restored.getVisitorSession()?.registrationId).toBe('reg-rahul');
  });
  it('does not substitute demo data when the visitor API is offline', async () => {
    const store = await import('./visitorSession');
    store.setVisitorSession(person('sunil'));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network unavailable')));
    const { apiRequest } = await import('./api');
    await expect(apiRequest('/api/v1/visits', 'visitor')).rejects.toThrow('network unavailable');
  });
  it('rejects an old response after switching visitors', async () => {
    const store = await import('./visitorSession');
    store.setVisitorSession(person('sunil'));
    let release!: (value: Response) => void;
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => { release = resolve; })));
    const { apiRequest } = await import('./api');
    const pending = apiRequest('/api/v1/visits/sunil', 'visitor');
    await Promise.resolve();
    store.setVisitorSession(person('rahul'));
    release(new Response(JSON.stringify({ visitor_name: 'Sunil' }), { status: 200 }));
    await expect(pending).rejects.toThrow('Visitor session changed');
    expect(store.getVisitorSession()?.user.id).toBe('rahul');
  });
});
