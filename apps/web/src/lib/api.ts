// Web API client used by useGatesyncApi.
import { handleFallbackRequest } from '@/lib/fallbackStore';
import type { UserRole } from '@/types/gatesync';
import { getVisitorSession, identityLog } from '@/lib/visitorSession';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

const tokenCache: Partial<Record<UserRole, string>> = {};

export async function getRoleToken(role: UserRole): Promise<string> {
  if (role === 'visitor') {
    const session = getVisitorSession();
    if (!session) throw new Error('Register or sign in with your visitor code first.');
    return session.access_token;
  }
  if (tokenCache[role]) return tokenCache[role]!;
  const res = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) {
    throw new Error(`Authentication failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token: string };
  tokenCache[role] = data.access_token;
  return data.access_token;
}

export async function apiRequest<T>(
  path: string,
  role: UserRole,
  options: RequestInit = {},
): Promise<T> {
  const identity = getVisitorSession();
  let token: string;
  try { token = await getRoleToken(role); } catch (error) {
    if (role !== 'visitor' && error instanceof TypeError) return handleFallbackRequest<T>(path, role, options);
    throw error;
  }
  const requestId = crypto.randomUUID();
  if (role === 'visitor') identityLog('request', { requestId, userId: identity?.user.id, path });
  let res: Response;
  try { res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'X-Request-ID': requestId, ...(options.headers ?? {}) },
  }); } catch (error) {
    if (role !== 'visitor') return handleFallbackRequest<T>(path, role, options);
    throw error;
  }
  if (role === 'visitor' && identity?.user.id !== getVisitorSession()?.user.id) throw new Error('Visitor session changed.');
  if (role === 'visitor') identityLog('response', { requestId, userId: identity?.user.id, path, status: String(res.status) });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const err = (await res.json()) as {
        detail?: string | Array<{ msg?: string; loc?: Array<string | number> }>;
      };
      if (typeof err.detail === 'string' && err.detail.trim()) {
        detail = err.detail;
      } else if (Array.isArray(err.detail) && err.detail.length > 0) {
        detail = err.detail
          .map((item) => {
            const field = item.loc?.slice(-1)[0];
            return field ? `${String(field)}: ${item.msg ?? 'Invalid value'}` : (item.msg ?? 'Invalid value');
          })
          .join('; ');
      }
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export interface ApiVisit {
  visitor_user_id?: string;
  id: string;
  visitor_name: string;
  organization: string;
  host_user_id: string;
  host_name: string;
  host_department: string;
  purpose: string;
  language: string;
  zone: string;
  scheduled_window: string;
  status: string;
  rejection_reason?: string | null;
  checklist_required: boolean;
  checklist_completed: boolean;
  assigned_asset_id?: string | null;
  pass_token?: string | null;
  pass_expires_at?: string | null;
  pass_revoked?: boolean | null;
  created_at: string;
}

export interface ApiNextStep {
  key: string;
  title: string;
  detail: string;
  state: 'done' | 'current' | 'upcoming' | 'blocked';
}

export interface ApiVisitDetail extends ApiVisit {
  next_steps: ApiNextStep[];
  events: {
    id: number;
    event_type: string;
    method: string;
    simulated: boolean;
    detail: string;
    created_at: string;
  }[];
}

export interface ApiAsset {
  id: string;
  name: string;
  category: string;
  lab: string;
  custodian: string;
  availability: string;
  condition: string;
  qr_code: string;
  assigned_visit_id?: string | null;
  last_inspected_at: string;
}

export interface ApiPassVerifyResult {
  token: string;
  verdict: 'VALID' | 'INVALID' | 'EXPIRED' | 'REVOKED' | 'NEEDS_REVIEW';
  reason: string;
  visit_id?: string | null;
  visitor_name?: string | null;
  authorized_zone?: string | null;
  expires_at?: string | null;
  checked_in: boolean;
  checked_out: boolean;
  method: string;
  simulated: boolean;
}

export interface ApiCheckpoint {
  id: string;
  event_id: string;
  name: string;
  location: string;
  order_index: number;
  is_mandatory: boolean;
  is_final_exit: boolean;
}

export interface ApiEvent {
  id: string;
  name: string;
  description: string;
  location: string;
  start_time: string;
  end_time: string;
  allow_repeat_scans: boolean;
  status: string;
  checkpoints: ApiCheckpoint[];
}

export interface ApiAttendee {
  id: string;
  event_id: string;
  full_name: string;
  email: string;
  organization: string;
  phone: string;
  pass_token: string;
  pass_status: string;
  pass_expires_at: string;
  registered_at: string;
}

export interface ApiAttendanceRecord {
  id: number;
  attendee_id: string;
  event_id: string;
  checkpoint_id: string;
  checkpoint_name: string;
  staff_id: string;
  staff_name: string;
  scan_status: string;
  method: string;
  scanned_at: string;
}

export interface ApiAttendanceScanResponse {
  status: string;
  message: string;
  attendee?: ApiAttendee | null;
  record?: ApiAttendanceRecord | null;
}

export interface ApiAttendeeJourney {
  attendee: ApiAttendee;
  event_name: string;
  journey_status: 'Registered' | 'Checked In' | 'Completed';
  last_checkpoint_name?: string | null;
  last_scanned_at?: string | null;
  missed_mandatory_checkpoints: string[];
  records: ApiAttendanceRecord[];
}

export interface ApiCheckpointCount {
  checkpoint_id: string;
  checkpoint_name: string;
  order_index: number;
  is_mandatory: boolean;
  count: number;
}

export interface ApiAttendanceDashboard {
  event_id: string;
  event_name: string;
  total_registered: number;
  currently_checked_in: number;
  completed_event: number;
  checkpoint_counts: ApiCheckpointCount[];
  attendees: ApiAttendeeJourney[];
}

export interface ApiChecklistItem {
  id: string;
  label: string;
  required: boolean;
}

export interface ApiChecklistTemplate {
  id: string;
  name: string;
  zone: string;
  status: string;
  items: ApiChecklistItem[];
}

export interface ApiChecklistSubmission {
  id: number;
  template_id: string;
  template_name: string;
  target_type: string;
  target_id: string;
  completed_item_ids: string[];
  all_mandatory_completed: boolean;
  submitted_by_id: string;
  submitted_by_name: string;
  submitted_at: string;
}
