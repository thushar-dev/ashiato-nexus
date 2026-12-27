// Handle fallback requests and derive next steps for visits.
import { PREVIEW_ALERTS, PREVIEW_ASSETS, PREVIEW_VISITS } from '@/data/previewData';
import type { ApiAsset, ApiNextStep, ApiPassVerifyResult, ApiVisit, ApiVisitDetail } from '@/lib/api';
import type { UserRole } from '@/types/gatesync';

interface StoredVisit extends ApiVisit {
  checked_in: boolean;
  checked_out: boolean;
  events: {
    id: number;
    event_type: string;
    method: string;
    simulated: boolean;
    detail: string;
    created_at: string;
  }[];
}

const nowIso = () => new Date().toISOString();

function createInitialVisits(): StoredVisit[] {
  return PREVIEW_VISITS.map((v, idx) => ({
    id: v.id,
    visitor_name: v.visitorName,
    organization: v.organization,
    host_user_id: 'usr-hst-01',
    host_name: v.hostName,
    host_department: v.hostDepartment,
    purpose: v.purpose,
    language: 'en',
    zone: v.zone,
    scheduled_window: v.scheduledWindow,
    status: v.status,
    rejection_reason: null,
    checklist_required: v.checklistRequired,
    checklist_completed: v.checklistCompleted,
    assigned_asset_id: v.assignedAsset ? v.assignedAsset.split(' ')[0] : null,
    pass_token: v.passToken === 'GS-OPQ-PENDING' ? null : v.passToken,
    pass_expires_at: v.passToken === 'GS-OPQ-PENDING' ? null : new Date(Date.now() + 6 * 3600_000).toISOString(),
    pass_revoked: false,
    created_at: new Date(Date.now() - (idx + 1) * 3600_000).toISOString(),
    checked_in: v.status === 'Checked In',
    checked_out: false,
    events: [
      {
        id: idx * 10 + 1,
        event_type: 'VISIT_CREATED',
        method: 'system',
        simulated: false,
        detail: `Visitor registration submitted for ${v.zone}.`,
        created_at: new Date(Date.now() - (idx + 2) * 3600_000).toISOString(),
      },
      ...(v.status !== 'Pending'
        ? [
            {
              id: idx * 10 + 2,
              event_type: 'VISIT_APPROVED',
              method: 'system',
              simulated: false,
              detail: `Approved by ${v.hostName}; opaque pass ${v.passToken} issued.`,
              created_at: new Date(Date.now() - (idx + 1) * 3600_000).toISOString(),
            },
          ]
        : []),
      ...(v.status === 'Checked In'
        ? [
            {
              id: idx * 10 + 3,
              event_type: 'PASS_CHECK_IN',
              method: 'qr',
              simulated: false,
              detail: `Verified and checked in at North Gate.`,
              created_at: new Date(Date.now() - 1800_000).toISOString(),
            },
          ]
        : []),
    ],
  }));
}

function createInitialAssets(): ApiAsset[] {
  return PREVIEW_ASSETS.map((a) => ({
    id: a.id,
    name: a.name,
    category: a.category,
    lab: a.lab,
    custodian: a.custodian,
    availability: a.availability,
    condition: a.condition,
    qr_code: a.qrCode,
    assigned_visit_id: a.id === 'AST-402' ? 'VST-2026-084' : null,
    last_inspected_at: nowIso(),
  }));
}

function createInitialAlerts() {
  return PREVIEW_ALERTS.map((a) => ({
    id: a.id,
    title: a.title,
    category: a.category,
    severity: a.severity,
    zone: a.zone,
    status: a.status,
    explanation: a.explanation,
    recommended_action: 'Review event log and verify physical badge/asset status.',
    created_at: nowIso(),
  }));
}

let visitsStore: StoredVisit[] = createInitialVisits();
let assetsStore: ApiAsset[] = createInitialAssets();
let alertsStore = createInitialAlerts();
let eventSeq = 500;

export function computeNextSteps(visit: StoredVisit): ApiNextStep[] {
  const isRejected = visit.status === 'Rejected';
  const isApproved = ['Approved', 'Checked In', 'Completed'].includes(visit.status);
  const isCheckedIn = visit.checked_in || visit.status === 'Checked In' || visit.status === 'Completed';
  const isCheckedOut = visit.checked_out || visit.status === 'Completed';

  const steps: ApiNextStep[] = [
    {
      key: 'registration',
      title: 'Registration Submitted',
      detail: `Submitted for ${visit.zone}`,
      state: 'done',
    },
    {
      key: 'approval',
      title: 'Host Approval',
      detail: isRejected
        ? `Rejected: ${visit.rejection_reason ?? 'Declined by host'}`
        : isApproved
          ? `Approved by ${visit.host_name}`
          : `Awaiting review by ${visit.host_name}`,
      state: isRejected ? 'blocked' : isApproved ? 'done' : 'current',
    },
    {
      key: 'check_in',
      title: 'Gate Check-In',
      detail: isCheckedIn
        ? 'Checked in via Digital Passport'
        : isApproved
          ? 'Present Digital Passport QR/NFC at gate'
          : 'Unlocks after host approval',
      state: isRejected ? 'blocked' : isCheckedIn ? 'done' : isApproved ? 'current' : 'upcoming',
    },
    {
      key: 'checklist',
      title: 'Laboratory Safety Checklist',
      detail: visit.checklist_completed
        ? 'Safety acknowledgements recorded'
        : visit.checklist_required
          ? 'Complete mandatory PPE & lab briefing'
          : 'Optional orientation acknowledgement',
      state: isRejected
        ? 'blocked'
        : visit.checklist_completed
          ? 'done'
          : isCheckedIn
            ? 'current'
            : 'upcoming',
    },
    {
      key: 'asset',
      title: 'Equipment Custody',
      detail: visit.assigned_asset_id
        ? `Assigned asset ${visit.assigned_asset_id} — return before exit`
        : 'No lab equipment assigned yet',
      state: isRejected
        ? 'blocked'
        : isCheckedOut && Boolean(visit.assigned_asset_id)
          ? 'done'
          : isCheckedIn && Boolean(visit.assigned_asset_id)
            ? 'current'
            : 'upcoming',
    },
    {
      key: 'check_out',
      title: 'Gate Check-Out',
      detail: isCheckedOut ? 'Visit completed' : 'Scan Digital Passport on exit',
      state: isCheckedOut
        ? 'done'
        : isCheckedIn && (!visit.checklist_required || visit.checklist_completed) && !visit.assigned_asset_id
          ? 'current'
          : 'upcoming',
    },
  ];

  return steps;
}

function toVisitDetail(visit: StoredVisit): ApiVisitDetail {
  return {
    ...visit,
    next_steps: computeNextSteps(visit),
    events: visit.events,
  };
}

function parseBody(options?: RequestInit): Record<string, unknown> {
  if (!options?.body || typeof options.body !== 'string') return {};
  try {
    return JSON.parse(options.body) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function handleFallbackRequest<T>(
  path: string,
  _role: UserRole,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const [cleanPath, queryString = ''] = path.split('?');
  const params = new URLSearchParams(queryString);
  const body = parseBody(options);

  if (cleanPath === '/api/v1/visits' && method === 'GET') {
    return visitsStore as unknown as T;
  }

  if (cleanPath === '/api/v1/visits' && method === 'POST') {
    const id = `VST-2026-${String(Math.floor(100 + Math.random() * 899))}`;
    const created: StoredVisit = {
      id,
      visitor_name: String(body.visitor_name ?? 'Guest Visitor'),
      organization: String(body.organization ?? 'External Partner'),
      host_user_id: String(body.host_user_id ?? 'usr-hst-01'),
      host_name: 'Dr. Vikram Kulkarni',
      host_department: 'Robotics & Autonomous Systems',
      purpose: String(body.purpose ?? 'Campus Visit'),
      language: String(body.language ?? 'en'),
      zone: String(body.zone ?? 'Block C · Mechatronics Lab 204'),
      scheduled_window: String(body.scheduled_window ?? 'Today, 15:00 – 18:00 IST'),
      status: 'Pending',
      rejection_reason: null,
      checklist_required: true,
      checklist_completed: false,
      assigned_asset_id: null,
      pass_token: null,
      pass_expires_at: null,
      pass_revoked: false,
      created_at: nowIso(),
      checked_in: false,
      checked_out: false,
      events: [
        {
          id: ++eventSeq,
          event_type: 'VISIT_CREATED',
          method: 'system',
          simulated: false,
          detail: `Registration submitted in language '${String(body.language ?? 'en')}'.`,
          created_at: nowIso(),
        },
      ],
    };
    visitsStore = [created, ...visitsStore];
    return created as unknown as T;
  }

  const visitMatch = cleanPath.match(/^\/api\/v1\/visits\/([^/]+)$/);
  if (visitMatch && method === 'GET') {
    const found = visitsStore.find((v) => v.id === visitMatch[1]) ?? visitsStore[0];
    return toVisitDetail(found) as unknown as T;
  }

  const approveMatch = cleanPath.match(/^\/api\/v1\/visits\/([^/]+)\/approve$/);
  if (approveMatch && method === 'POST') {
    const visit = visitsStore.find((v) => v.id === approveMatch[1]);
    if (visit) {
      visit.status = 'Approved';
      visit.pass_token = visit.pass_token ?? `GS-OPQ-${Math.floor(10000 + Math.random() * 89999)}`;
      visit.pass_expires_at = new Date(Date.now() + 8 * 3600_000).toISOString();
      visit.pass_revoked = false;
      visit.events.push({
        id: ++eventSeq,
        event_type: 'VISIT_APPROVED',
        method: 'system',
        simulated: false,
        detail: `Approved by ${visit.host_name}; pass ${visit.pass_token} issued.`,
        created_at: nowIso(),
      });
    }
    return (visit ?? visitsStore[0]) as unknown as T;
  }

  const rejectMatch = cleanPath.match(/^\/api\/v1\/visits\/([^/]+)\/reject$/);
  if (rejectMatch && method === 'POST') {
    const visit = visitsStore.find((v) => v.id === rejectMatch[1]);
    if (visit) {
      visit.status = 'Rejected';
      visit.rejection_reason = String(body.reason ?? 'Declined by host');
      visit.events.push({
        id: ++eventSeq,
        event_type: 'VISIT_REJECTED',
        method: 'system',
        simulated: false,
        detail: `Rejected: ${visit.rejection_reason}`,
        created_at: nowIso(),
      });
    }
    return (visit ?? visitsStore[0]) as unknown as T;
  }

  const checklistMatch = cleanPath.match(/^\/api\/v1\/visits\/([^/]+)\/checklist$/);
  if (checklistMatch && method === 'POST') {
    const visit = visitsStore.find((v) => v.id === checklistMatch[1]) ?? visitsStore[0];
    visit.checklist_completed = true;
    visit.events.push({
      id: ++eventSeq,
      event_type: 'CHECKLIST_ACKNOWLEDGED',
      method: 'system',
      simulated: false,
      detail: 'Mandatory laboratory safety checklist acknowledged.',
      created_at: nowIso(),
    });
    return toVisitDetail(visit) as unknown as T;
  }

  if (cleanPath === '/api/v1/passes/verify' && method === 'POST') {
    const token = String(body.token ?? '');
    const visit = visitsStore.find((v) => v.pass_token === token);
    const result: ApiPassVerifyResult = visit
      ? {
          token,
          verdict: visit.pass_revoked ? 'REVOKED' : visit.status === 'Expired' ? 'EXPIRED' : 'VALID',
          reason: visit.pass_revoked ? 'Pass revoked by security.' : 'Opaque credential verified.',
          visit_id: visit.id,
          visitor_name: visit.visitor_name,
          authorized_zone: visit.zone,
          expires_at: visit.pass_expires_at,
          checked_in: visit.checked_in,
          checked_out: visit.checked_out,
          method: String(body.method ?? 'qr'),
          simulated: Boolean(body.simulated),
        }
      : {
          token,
          verdict: 'INVALID',
          reason: 'Token not recognized in campus registry.',
          checked_in: false,
          checked_out: false,
          method: String(body.method ?? 'qr'),
          simulated: Boolean(body.simulated),
        };
    return result as unknown as T;
  }

  const passActionMatch = cleanPath.match(/^\/api\/v1\/passes\/([^/]+)\/(check-in|check-out|revoke)$/);
  if (passActionMatch && method === 'POST') {
    const token = decodeURIComponent(passActionMatch[1]);
    const action = passActionMatch[2];
    const visit = visitsStore.find((v) => v.pass_token === token) ?? visitsStore[0];
    if (action === 'check-in') {
      visit.checked_in = true;
      visit.status = 'Checked In';
    } else if (action === 'check-out') {
      visit.checked_out = true;
      visit.status = 'Completed';
    } else if (action === 'revoke') {
      visit.pass_revoked = true;
    }
    return visit as unknown as T;
  }

  if (cleanPath === '/api/v1/passes/scans') {
    const scans = visitsStore.flatMap((v) =>
      v.events.map((ev) => ({ ...ev, visit_id: v.id })),
    );
    return scans as unknown as T;
  }

  if (cleanPath === '/api/v1/assets' && method === 'GET') {
    return assetsStore as unknown as T;
  }

  const assetMatch = cleanPath.match(/^\/api\/v1\/assets\/([^/]+)$/);
  if (assetMatch && method === 'GET') {
    const asset = assetsStore.find((a) => a.id === assetMatch[1]) ?? assetsStore[0];
    return {
      asset,
      inspections: [
        {
          id: 1,
          stage: 'pre_use',
          condition: asset.condition,
          notes: 'Baseline bench calibration verified.',
          inspector_name: asset.custodian,
          visit_id: asset.assigned_visit_id,
          created_at: asset.last_inspected_at,
        },
      ],
      maintenance_tickets:
        asset.condition === 'Damaged'
          ? [
              {
                id: 'MNT-104',
                priority: 'High',
                status: 'Open',
                summary: 'Yaw axis bearing inspection queued.',
                created_at: nowIso(),
              },
            ]
          : [],
    } as unknown as T;
  }

  const checkoutMatch = cleanPath.match(/^\/api\/v1\/assets\/([^/]+)\/checkout$/);
  if (checkoutMatch && method === 'POST') {
    const asset = assetsStore.find((a) => a.id === checkoutMatch[1]) ?? assetsStore[0];
    asset.availability = 'Checked Out';
    asset.condition = String(body.condition ?? 'Good');
    asset.assigned_visit_id = String(body.visit_id ?? 'VST-2026-084');
    return asset as unknown as T;
  }

  const returnMatch = cleanPath.match(/^\/api\/v1\/assets\/([^/]+)\/return$/);
  if (returnMatch && method === 'POST') {
    const asset = assetsStore.find((a) => a.id === returnMatch[1]) ?? assetsStore[0];
    const cond = String(body.condition ?? 'Good');
    asset.condition = cond;
    asset.availability = cond === 'Damaged' ? 'Maintenance' : 'Available';
    asset.assigned_visit_id = null;
    return asset as unknown as T;
  }

  if (cleanPath === '/api/v1/maintenance') {
    return [
      {
        id: 'MNT-104',
        asset_id: 'AST-115',
        priority: 'High',
        status: 'Open',
        summary: 'Minor bearing play observed on yaw axis during return check.',
        created_at: nowIso(),
      },
    ] as unknown as T;
  }

  if (cleanPath === '/api/v1/alerts') {
    return alertsStore as unknown as T;
  }

  if (cleanPath === '/api/v1/audit') {
    return visitsStore.flatMap((v) =>
      v.events.map((ev) => ({
        id: ev.id,
        action: ev.event_type,
        entity_type: 'visit_request',
        entity_id: v.id,
        actor_id: 'system',
        actor_role: 'admin',
        detail: ev.detail,
        created_at: ev.created_at,
      })),
    ) as unknown as T;
  }

  if (cleanPath === '/api/v1/analytics/overview') {
    const range = params.get('range') ?? '7d';
    return {
      range,
      data_source: 'Local Interactive Store',
      visitor_trends: [
        { day: 'Mon', registrations: 18, checkins: 14 },
        { day: 'Tue', registrations: 24, checkins: 20 },
        { day: 'Wed', registrations: 21, checkins: 19 },
        { day: 'Thu', registrations: 29, checkins: 25 },
        { day: 'Fri', registrations: 26, checkins: 22 },
        { day: 'Sat', registrations: 11, checkins: 9 },
        { day: 'Sun', registrations: 8, checkins: 7 },
      ],
      purpose_distribution: [
        { name: 'Lab Calibration', value: 42 },
        { name: 'Faculty Meeting', value: 28 },
        { name: 'Vendor Audit', value: 18 },
        { name: 'Academic Review', value: 12 },
      ],
      hourly_checkins: [
        { hour: '09:00', volume: 8 },
        { hour: '10:00', volume: 15 },
        { hour: '11:00', volume: 12 },
        { hour: '14:00', volume: 11 },
        { hour: '16:00', volume: 6 },
      ],
      approval_turnaround: [
        { bucket: '<10m', count: 19 },
        { bucket: '10-30m', count: 14 },
        { bucket: '30-60m', count: 5 },
      ],
      alert_trends: [
        { day: 'Mon', opened: 2, resolved: 2, avg_mins: 18 },
        { day: 'Tue', opened: 3, resolved: 2, avg_mins: 22 },
        { day: 'Wed', opened: 1, resolved: 2, avg_mins: 14 },
        { day: 'Thu', opened: 4, resolved: 3, avg_mins: 19 },
        { day: 'Fri', opened: 2, resolved: 2, avg_mins: 15 },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/analytics/assets') {
    return {
      range: params.get('range') ?? '7d',
      data_source: 'Local Interactive Store',
      availability_by_category: [
        { category: 'Optical & Sensing', available: 4, checked_out: 2, maintenance: 0 },
        { category: 'Test & Measurement', available: 6, checked_out: 1, maintenance: 1 },
        { category: 'Robotics Hardware', available: 3, checked_out: 2, maintenance: 1 },
      ],
      condition_outcomes: [
        { condition: 'Good', count: 14 },
        { condition: 'Fair', count: 3 },
        { condition: 'Damaged', count: 1 },
      ],
      maintenance_by_priority: [
        { priority: 'High', count: 1 },
        { priority: 'Medium', count: 2 },
        { priority: 'Low', count: 1 },
      ],
      utilization_trend: [
        { day: 'Mon', utilization_pct: 64 },
        { day: 'Tue', utilization_pct: 71 },
        { day: 'Wed', utilization_pct: 68 },
        { day: 'Thu', utilization_pct: 79 },
        { day: 'Fri', utilization_pct: 74 },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/analytics/labs') {
    return {
      range: params.get('range') ?? '7d',
      data_source: 'Local Interactive Store',
      occupancy_over_time: [
        { slot: '09:00', occupancy_pct: 32 },
        { slot: '11:00', occupancy_pct: 68 },
        { slot: '14:00', occupancy_pct: 74 },
        { slot: '16:00', occupancy_pct: 52 },
      ],
      checklist_by_lab: [
        { lab: 'Mechatronics 204', completion_pct: 96 },
        { lab: 'Embedded 102', completion_pct: 91 },
        { lab: 'Power Electronics', completion_pct: 88 },
      ],
      overall_checklist_pct: 92,
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/analytics/campus') {
    return {
      data_source: 'Local Interactive Store',
      zones: [
        { id: 'Z-NG', name: 'North Gate', type: 'gate', occupancy: '2 lane(s)', alerts: 1, assets_count: 0, x: 40, y: 180, w: 120, h: 70, drilldown: '/security/scan' },
        { id: 'Z-ML', name: 'Mechatronics Lab 204', type: 'lab', occupancy: '68%', alerts: 1, assets_count: 2, x: 210, y: 60, w: 190, h: 100, drilldown: '/lab/equipment' },
        { id: 'Z-EL', name: 'Embedded Lab 102', type: 'lab', occupancy: '45%', alerts: 0, assets_count: 1, x: 210, y: 190, w: 190, h: 100, drilldown: '/lab/equipment' },
        { id: 'Z-PE', name: 'Power Electronics', type: 'lab', occupancy: '52%', alerts: 1, assets_count: 1, x: 440, y: 120, w: 180, h: 110, drilldown: '/admin/alerts' },
      ],
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/ai/status') {
    return {
      reachable: false,
      mode: 'deterministic_fallback',
      base_url: 'http://localhost:8000',
      configured_model: 'deterministic-local',
      models: ['deterministic-local'],
      note: 'Using deterministic local compliance engine.',
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/admin/reset-demo' && method === 'POST') {
    visitsStore = createInitialVisits();
    assetsStore = createInitialAssets();
    alertsStore = createInitialAlerts();
    return { status: 'ok' } as unknown as T;
  }

  if (cleanPath === '/api/v1/ai/briefings') {
    return {
      generated_at: nowIso(),
      cached: false,
      provider_mode: 'deterministic_fallback',
      model: 'deterministic-local',
      latency_ms: 12,
      request_id: 'LOCAL-BRIEF-01',
      summary:
        'Campus zones are operating within compliance thresholds. 1 overdue equipment return (AST-209) and 1 maintenance ticket (AST-115) require lab follow-up.',
      facts: [
        `${visitsStore.filter((v) => v.status === 'Checked In').length} visitor(s) currently checked in on campus.`,
        `${visitsStore.filter((v) => v.status === 'Pending').length} visit request(s) awaiting host approval.`,
        `${assetsStore.filter((a) => a.availability === 'Overdue').length} overdue equipment return(s) flagged.`,
        `${alertsStore.filter((a) => a.status === 'Open').length} open compliance alert(s) in queue.`,
      ],
      recommendations: [
        { title: 'Review overdue return AST-209 in Lab Return Queue', route: '/lab/returns' },
        { title: 'Inspect AST-115 yaw bearing maintenance ticket', route: '/lab/maintenance' },
        { title: 'Triage pending host approvals', route: '/host/requests' },
      ],
      advisory_notice: 'Generated by local deterministic compliance engine (backend offline).',
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/ai/copilot') {
    const question = String(body.question ?? '').trim();
    return {
      answer: question
        ? `Advisory analysis for "${question}": Currently ${visitsStore.filter((v) => v.status === 'Checked In').length} visitor(s) are checked in, ${alertsStore.length} compliance alert(s) are active, and AST-209 is flagged overdue.`
        : 'All campus policies are active. Review /admin/alerts for open compliance exceptions.',
      citations: [
        { label: 'Alerts & Exceptions', route: '/admin/alerts' },
        { label: 'Lab Return Queue', route: '/lab/returns' },
        { label: 'Audit Logs', route: '/admin/audit' },
      ],
      provider_mode: 'deterministic_fallback',
      model: 'deterministic-local',
      latency_ms: 15,
      advisory_notice: 'Deterministic fallback response — verify against live audit logs.',
    } as unknown as T;
  }

  if (cleanPath === '/api/v1/ai/reports') {
    const reportType = String(body.report_type ?? 'daily_operations');
    return {
      report_type: reportType,
      title: `ASHIATO Operational Report (${reportType.replaceAll('_', ' ')})`,
      generated_at: nowIso(),
      provider_mode: 'deterministic_fallback',
      model: 'deterministic-local',
      latency_ms: 18,
      markdown: [
        `# ASHIATO Operational Summary`,
        ``,
        `- **Tracked Visits:** ${visitsStore.length}`,
        `- **Checked In:** ${visitsStore.filter((v) => v.status === 'Checked In').length}`,
        `- **Pending Approvals:** ${visitsStore.filter((v) => v.status === 'Pending').length}`,
        `- **Tracked Assets:** ${assetsStore.length}`,
        `- **Open Alerts:** ${alertsStore.length}`,
      ].join('\n'),
    } as unknown as T;
  }

  return {} as T;
}
