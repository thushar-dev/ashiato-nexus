// Used by AdminAlertsPage.tsx, AdminApprovalsPage.tsx, AdminAssetsPage.tsx and other modules.
import { useEffect } from 'react';
import { API_BASE_URL } from '@/lib/api';
import { getVisitorSession, setVisitorSession, identityLog, type VisitorSession } from '@/lib/visitorSession';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  apiRequest,
  type ApiAsset,
  type ApiAttendanceDashboard,
  type ApiAttendanceScanResponse,
  type ApiAttendee,
  type ApiAttendeeJourney,
  type ApiChecklistSubmission,
  type ApiChecklistTemplate,
  type ApiCheckpoint,
  type ApiEvent,
  type ApiPassVerifyResult,
  type ApiVisit,
  type ApiVisitDetail,
} from '@/lib/api';
import type { UserRole } from '@/types/gatesync';

export function useVisits(role: UserRole) {
  return useQuery({
    queryKey: ['visits', role, getVisitorSession()?.user.id],
    queryFn: () => apiRequest<ApiVisit[]>('/api/v1/visits', role),
    refetchInterval: 5000,
  });
}

export function useVisitDetail(visitId: string, role: UserRole) {
  const query = useQuery({
    queryKey: ['visit', visitId, role, getVisitorSession()?.user.id],
    queryFn: () => apiRequest<ApiVisitDetail>(`/api/v1/visits/${visitId}`, role),
    enabled: Boolean(visitId),
  });
  useEffect(() => {
    const session = getVisitorSession();
    if (role === 'visitor' && session && query.data?.visitor_user_id === session.user.id && session.visitId !== query.data.id) {
      setVisitorSession({ ...session, visitId: query.data.id });
    }
  }, [query.data, role]);
  return query;
}

export function useCreateVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      visitor_name: string;
      organization: string;
      host_user_id: string;
      purpose: string;
      zone: string;
      scheduled_window: string;
      language: 'en' | 'kn' | 'hi';
    }) =>
      (async () => {
        const previousSession = getVisitorSession();
        const requestId = crypto.randomUUID();
        identityLog('registration-submitted', { requestId });
        let response: Response;
        try {
          response = await fetch(`${API_BASE_URL}/api/v1/visitors/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Request-ID': requestId },
            body: JSON.stringify(payload),
          });
        } catch {
          throw new Error('Unable to reach the server. Please check your connection and try again.');
        }
        if (!response.ok) {
          let detail =
            response.status >= 500
              ? 'Our server is temporarily unavailable. Your entered details have been preserved.'
              : `Registration failed (${response.status}). Please review your details and try again.`;
          try {
            const err = (await response.json()) as {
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
        const result = await response.json() as VisitorSession & { visit: ApiVisit };
        if (getVisitorSession() !== previousSession) throw new Error('Session changed during registration. Please retry.');
        if (!result.user?.id || result.visit.visitor_user_id !== result.user.id) throw new Error('Invalid registration identity.');
        await qc.cancelQueries();
        qc.clear();
        setVisitorSession({ ...result, visitId: result.visit.id, registrationId: undefined });
        identityLog('active-visitor-established', { requestId, userId: result.user.id, visitId: result.visit.id });
        return result.visit;
      })(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visits'] });
    },
  });
}

export function useApproveVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ visitId, role = 'host' }: { visitId: string; role?: UserRole }) =>
      apiRequest<ApiVisit>(`/api/v1/visits/${visitId}/approve`, role, {
        method: 'POST',
        body: JSON.stringify({ valid_hours: 8 }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visits'] });
      qc.invalidateQueries({ queryKey: ['visit'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useRejectVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ visitId, reason, role = 'host' }: { visitId: string; reason: string; role?: UserRole }) =>
      apiRequest<ApiVisit>(`/api/v1/visits/${visitId}/reject`, role, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visits'] });
      qc.invalidateQueries({ queryKey: ['visit'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useAcknowledgeChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ visitId, items }: { visitId: string; items: string[] }) =>
      apiRequest<ApiVisitDetail>(`/api/v1/visits/${visitId}/checklist`, 'visitor', {
        method: 'POST',
        body: JSON.stringify({ items_acknowledged: items }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['visit', vars.visitId] });
      qc.invalidateQueries({ queryKey: ['visits'] });
    },
  });
}

export function useVerifyPass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { token: string; method: 'qr' | 'nfc' | 'manual'; zone: string; simulated: boolean }) =>
      apiRequest<ApiPassVerifyResult>('/api/v1/passes/verify', 'security', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['scans'] });
      qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

export function useGatePassAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ token, action }: { token: string; action: 'check-in' | 'check-out' | 'revoke' }) =>
      apiRequest<ApiVisit>(`/api/v1/passes/${encodeURIComponent(token)}/${action}`, 'security', {
        method: 'POST',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['visits'] });
      qc.invalidateQueries({ queryKey: ['visit'] });
      qc.invalidateQueries({ queryKey: ['scans'] });
      qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useScanHistory() {
  return useQuery({
    queryKey: ['scans', getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<
        { id: number; visit_id: string; event_type: string; method: string; simulated: boolean; detail: string; created_at: string }[]
      >('/api/v1/passes/scans', 'security'),
  });
}

export function useAssets(role: UserRole = 'lab') {
  return useQuery({
    queryKey: ['assets', getVisitorSession()?.user.id],
    queryFn: () => apiRequest<ApiAsset[]>('/api/v1/assets', role),
  });
}

export function useAssetDetail(assetId: string) {
  return useQuery({
    queryKey: ['asset', assetId, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        asset: ApiAsset;
        inspections: { id: number; stage: string; condition: string; notes: string; inspector_name: string; visit_id?: string | null; created_at: string }[];
        maintenance_tickets: { id: string; priority: string; status: string; summary: string; created_at: string }[];
      }>(`/api/v1/assets/${assetId}`, 'lab'),
    enabled: Boolean(assetId),
  });
}

export function useCheckoutAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      assetId,
      visit_id,
      condition,
      notes,
    }: {
      assetId: string;
      visit_id: string;
      condition: 'Good' | 'Fair' | 'Damaged';
      notes: string;
    }) =>
      apiRequest<ApiAsset>(`/api/v1/assets/${assetId}/checkout`, 'lab', {
        method: 'POST',
        body: JSON.stringify({ visit_id, condition, notes }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      qc.invalidateQueries({ queryKey: ['asset'] });
      qc.invalidateQueries({ queryKey: ['visits'] });
    },
  });
}

export function useReturnAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      assetId,
      condition,
      notes,
    }: {
      assetId: string;
      condition: 'Good' | 'Fair' | 'Damaged';
      notes: string;
    }) =>
      apiRequest<ApiAsset>(`/api/v1/assets/${assetId}/return`, 'lab', {
        method: 'POST',
        body: JSON.stringify({ condition, notes }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      qc.invalidateQueries({ queryKey: ['asset'] });
      qc.invalidateQueries({ queryKey: ['maintenance'] });
      qc.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

export function useMaintenanceQueue() {
  return useQuery({
    queryKey: ['maintenance', getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{ id: string; asset_id: string; priority: string; status: string; summary: string; created_at: string }[]>(
        '/api/v1/maintenance',
        'lab',
      ),
  });
}

export function useAlerts(role: UserRole = 'admin') {
  return useQuery({
    queryKey: ['alerts', role, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<
        { id: string; title: string; category: string; severity: string; zone: string; status: string; explanation: string; recommended_action: string; created_at: string }[]
      >('/api/v1/alerts', role),
  });
}

export function useAuditEvents() {
  return useQuery({
    queryKey: ['audit', getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<
        { id: number; action: string; entity_type: string; entity_id: string; actor_id: string; actor_role: string; detail: string; created_at: string }[]
      >('/api/v1/audit', 'admin'),
  });
}

export function useOverviewAnalytics(range: 'today' | '7d' | '30d' = '7d') {
  return useQuery({
    queryKey: ['analytics-overview', range, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        range: string;
        data_source: string;
        visitor_trends: { day: string; registrations: number; checkins: number }[];
        purpose_distribution: { name: string; value: number }[];
        hourly_checkins: { hour: string; volume: number }[];
        approval_turnaround: { bucket: string; count: number }[];
        alert_trends: { day: string; opened: number; resolved: number; avg_mins: number }[];
      }>(`/api/v1/analytics/overview?range=${range}`, 'admin'),
  });
}

export function useAssetAnalytics(range: 'today' | '7d' | '30d' = '7d') {
  return useQuery({
    queryKey: ['analytics-assets', range, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        range: string;
        data_source: string;
        availability_by_category: { category: string; available: number; checked_out: number; maintenance: number }[];
        condition_outcomes: { condition: string; count: number }[];
        maintenance_by_priority: { priority: string; count: number }[];
        utilization_trend: { day: string; utilization_pct: number }[];
      }>(`/api/v1/analytics/assets?range=${range}`, 'admin'),
  });
}

export function useLabAnalytics(range: 'today' | '7d' | '30d' = '7d') {
  return useQuery({
    queryKey: ['analytics-labs', range, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        range: string;
        data_source: string;
        occupancy_over_time: { slot: string; occupancy_pct: number }[];
        checklist_by_lab: { lab: string; completion_pct: number }[];
        overall_checklist_pct: number;
      }>(`/api/v1/analytics/labs?range=${range}`, 'admin'),
  });
}

export function useCampusTwin() {
  return useQuery({
    queryKey: ['analytics-campus', getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        data_source: string;
        zones: {
          id: string;
          name: string;
          type: string;
          occupancy: string;
          alerts: number;
          assets_count: number;
          x: number;
          y: number;
          w: number;
          h: number;
          drilldown: string;
        }[];
      }>('/api/v1/analytics/campus', 'admin'),
  });
}

export function useAiStatus() {
  return useQuery({
    queryKey: ['ai-status', getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        reachable: boolean;
        mode: string;
        base_url: string;
        configured_model: string;
        models: string[];
        note: string;
      }>('/api/v1/ai/status', 'admin'),
  });
}

export function useMorningBriefing(forceRefresh = false) {
  return useQuery({
    queryKey: ['ai-briefing', forceRefresh, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<{
        generated_at: string;
        cached: boolean;
        provider_mode: string;
        model: string;
        latency_ms: number;
        request_id: string;
        summary: string;
        facts: string[];
        recommendations: { title: string; route: string }[];
        advisory_notice: string;
      }>('/api/v1/ai/briefings', 'admin', {
        method: 'POST',
        body: JSON.stringify({ force_refresh: forceRefresh }),
      }),
  });
}

export function useCopilotMutation() {
  return useMutation({
    mutationFn: (question: string) =>
      apiRequest<{
        answer: string;
        citations: { label: string; route: string }[];
        provider_mode: string;
        model: string;
        latency_ms: number;
        advisory_notice: string;
      }>('/api/v1/ai/copilot', 'admin', {
        method: 'POST',
        body: JSON.stringify({ question }),
      }),
  });
}

export function useOperationalReportMutation() {
  return useMutation({
    mutationFn: (reportType: string) =>
      apiRequest<{
        report_type: string;
        title: string;
        generated_at: string;
        provider_mode: string;
        model: string;
        latency_ms: number;
        markdown: string;
      }>('/api/v1/ai/reports', 'admin', {
        method: 'POST',
        body: JSON.stringify({ report_type: reportType }),
      }),
  });
}

export function useUpdateVisit(role: UserRole = 'host') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      visitId,
      scheduled_window,
      zone,
      purpose,
    }: {
      visitId: string;
      scheduled_window?: string;
      zone?: string;
      purpose?: string;
    }) =>
      apiRequest<ApiVisit>(`/api/v1/visits/${visitId}`, role, {
        method: 'PATCH',
        body: JSON.stringify({ scheduled_window, zone, purpose }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['visits'] });
    },
  });
}

export function useEvents(role: UserRole = 'admin') {
  return useQuery({
    queryKey: ['events', role, getVisitorSession()?.user.id],
    queryFn: () => apiRequest<ApiEvent[]>('/api/v1/events', role),
  });
}

export function useCreateCheckpoint(role: UserRole = 'admin') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      name,
      location,
      order_index,
      is_mandatory,
      is_final_exit,
    }: {
      eventId: string;
      name: string;
      location: string;
      order_index: number;
      is_mandatory: boolean;
      is_final_exit: boolean;
    }) =>
      apiRequest<ApiCheckpoint>(`/api/v1/events/${eventId}/checkpoints`, role, {
        method: 'POST',
        body: JSON.stringify({ name, location, order_index, is_mandatory, is_final_exit }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['events'] });
      void qc.invalidateQueries({ queryKey: ['attendance-dashboard'] });
    },
  });
}

export function useAttendees(eventId = 'EVT-2026-01', q = '', role: UserRole = 'admin') {
  return useQuery({
    queryKey: ['attendees', eventId, q, role, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<ApiAttendee[]>(
        `/api/v1/attendees?event_id=${encodeURIComponent(eventId)}&q=${encodeURIComponent(q)}`,
        role,
      ),
  });
}

export function useRegisterAttendee(role: UserRole = 'admin') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      event_id?: string;
      full_name: string;
      email?: string;
      organization?: string;
      phone?: string;
    }) =>
      apiRequest<ApiAttendee>('/api/v1/attendees', role, {
        method: 'POST',
        body: JSON.stringify({ event_id: 'EVT-2026-01', ...payload }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['attendees'] });
      void qc.invalidateQueries({ queryKey: ['attendance-dashboard'] });
    },
  });
}

export function useAttendeeJourney(attendeeId: string | undefined, role: UserRole = 'admin') {
  return useQuery({
    queryKey: ['attendee-journey', attendeeId, role, getVisitorSession()?.user.id],
    enabled: Boolean(attendeeId),
    queryFn: () => apiRequest<ApiAttendeeJourney>(`/api/v1/attendees/${attendeeId}/journey`, role),
  });
}

export function useScanAttendance(role: UserRole = 'security') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      pass_token: string;
      event_id: string;
      checkpoint_id: string;
      method: 'qr' | 'manual';
    }) =>
      apiRequest<ApiAttendanceScanResponse>('/api/v1/attendance/scan', role, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['attendance-dashboard'] });
      void qc.invalidateQueries({ queryKey: ['attendee-journey'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}

export function useAttendanceDashboard(eventId = 'EVT-2026-01', q = '', role: UserRole = 'admin') {
  return useQuery({
    queryKey: ['attendance-dashboard', eventId, q, role, getVisitorSession()?.user.id],
    queryFn: () =>
      apiRequest<ApiAttendanceDashboard>(
        `/api/v1/attendance/dashboard?event_id=${encodeURIComponent(eventId)}&q=${encodeURIComponent(q)}`,
        role,
      ),
  });
}

export function useChecklistTemplates(role: UserRole = 'lab') {
  return useQuery({
    queryKey: ['checklist-templates', role, getVisitorSession()?.user.id],
    queryFn: () => apiRequest<ApiChecklistTemplate[]>('/api/v1/checklists/templates', role),
  });
}

export function useChecklistSubmissions(role: UserRole = 'lab') {
  return useQuery({
    queryKey: ['checklist-submissions', role, getVisitorSession()?.user.id],
    queryFn: () => apiRequest<ApiChecklistSubmission[]>('/api/v1/checklists/submissions', role),
  });
}

export function useSubmitChecklistTemplate(role: UserRole = 'lab') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      templateId,
      target_type,
      target_id,
      completed_item_ids,
    }: {
      templateId: string;
      target_type: 'attendee' | 'visit' | 'asset' | 'activity';
      target_id: string;
      completed_item_ids: string[];
    }) =>
      apiRequest<ApiChecklistSubmission>(`/api/v1/checklists/templates/${templateId}/submit`, role, {
        method: 'POST',
        body: JSON.stringify({ target_type, target_id, completed_item_ids }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['checklist-submissions'] });
      void qc.invalidateQueries({ queryKey: ['visits'] });
      void qc.invalidateQueries({ queryKey: ['audit'] });
    },
  });
}
