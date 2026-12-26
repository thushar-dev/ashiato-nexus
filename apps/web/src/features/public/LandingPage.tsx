// Web route: /
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { BRAND } from '@/config/brand';
import { ROLE_HOME_ROUTE, useAuth } from '@/contexts/AuthContext';
import { HERO_CONTAINER, HERO_ITEM, MOTION_DURATIONS, MOTION_EASE } from '@/lib/motion';
import type { StatusTone, UserRole } from '@/types/gatesync';

interface JourneyStep {
  id: string;
  label: string;
  actor: string;
  summary: string;
  passStatus: string;
  passTone: StatusTone;
  tokenDisplay: string;
  zoneScope: string;
  assetState: string;
  cx: number;
  cy: number;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'arrival',
    label: 'Arrival',
    actor: 'Visitor',
    summary: 'Guest submits visit details, destination lab, and preferred language.',
    passStatus: 'Awaiting Approval',
    passTone: 'pending',
    tokenDisplay: 'Pending issuance',
    zoneScope: 'Block C · Mechatronics Lab 204',
    assetState: 'No equipment issued yet',
    cx: 48,
    cy: 86,
  },
  {
    id: 'approval',
    label: 'Host Approval',
    actor: 'Faculty Host',
    summary: 'Host confirms the appointment window and authorizes specific campus zones.',
    passStatus: 'Approved',
    passTone: 'approved',
    tokenDisplay: 'GS-OPQ-88412',
    zoneScope: 'Block C · Mechatronics Lab 204',
    assetState: 'Pre-approved for bench access',
    cx: 158,
    cy: 46,
  },
  {
    id: 'verification',
    label: 'Gate Verification',
    actor: 'Security Officer',
    summary: 'Turnstile verifies the opaque QR/NFC token and records timestamped entry.',
    passStatus: 'Checked In',
    passTone: 'valid',
    tokenDisplay: 'GS-OPQ-88412',
    zoneScope: 'North Gate → Block C',
    assetState: 'Entry logged at 10:04 IST',
    cx: 274,
    cy: 76,
  },
  {
    id: 'lab',
    label: 'Lab Access',
    actor: 'Lab Manager',
    summary: 'Safety checklist is acknowledged and equipment is issued after pre-use inspection.',
    passStatus: 'Lab Active',
    passTone: 'info',
    tokenDisplay: 'GS-OPQ-88412',
    zoneScope: 'Mechatronics Lab 204',
    assetState: 'AST-402 LiDAR Rig · Good',
    cx: 386,
    cy: 38,
  },
  {
    id: 'checkout',
    label: 'Checkout',
    actor: 'Lab & Gate',
    summary: 'Post-return condition is inspected, asset custody closes, and exit is verified.',
    passStatus: 'Completed',
    passTone: 'valid',
    tokenDisplay: 'Pass Closed',
    zoneScope: 'All zones cleared',
    assetState: 'AST-402 returned & inspected',
    cx: 492,
    cy: 70,
  },
];

const ROLE_EXPERIENCES: {
  role: UserRole;
  label: string;
  headline: string;
  summary: string;
  highlights: string[];
  metricLabel: string;
  metricValue: string;
  icon: typeof QrCode;
}[] = [
  {
    role: 'visitor',
    label: 'Visitor',
    headline: 'A clear, guided path from registration to departure.',
    summary:
      'Visitors register in English, Kannada, or Hindi, receive an opaque QR pass, and always see their exact next step.',
    highlights: [
      'State-driven NextStep milestone tracker',
      'Time-bound Digital Passport with zero embedded personal data',
      'Integrated laboratory safety acknowledgement',
    ],
    metricLabel: 'Guidance',
    metricValue: '6-step state timeline',
    icon: QrCode,
  },
  {
    role: 'host',
    label: 'Host / Faculty',
    headline: 'Approve visits with full context and zero back-and-forth.',
    summary:
      'Faculty hosts review incoming requests, verify laboratory scope, and approve or decline with a recorded reason.',
    highlights: [
      'Scannable approval inbox with purpose and organization context',
      'Mandatory reason capture on rejections for audit clarity',
      'Live view of active sponsored guests on campus',
    ],
    metricLabel: 'Control',
    metricValue: 'Zone-scoped approvals',
    icon: UserCheck,
  },
  {
    role: 'security',
    label: 'Security Officer',
    headline: 'High-contrast gate verification built for speed.',
    summary:
      'Officers validate QR or NFC credentials in seconds, log entry and exit, and catch expired or revoked passes immediately.',
    highlights: [
      'Unambiguous VALID, EXPIRED, REVOKED, and INVALID states',
      'Manual token lookup fallback when cameras are unavailable',
      'Automatic anomaly alerts on unauthorized attempts',
    ],
    metricLabel: 'Verification',
    metricValue: 'QR + NFC unified check',
    icon: ShieldCheck,
  },
  {
    role: 'lab',
    label: 'Lab Manager',
    headline: 'Separate physical condition from checkout availability.',
    summary:
      'Lab managers track custody per visit, record before/after inspections, and route damaged equipment directly to maintenance.',
    highlights: [
      'Asset Health Passport with QR identity and custody trail',
      'Pre-issue and post-return condition inspections',
      'Checklist enforcement prior to equipment checkout',
    ],
    metricLabel: 'Custody',
    metricValue: 'Before / after inspections',
    icon: FlaskConical,
  },
  {
    role: 'admin',
    label: 'Administrator',
    headline: 'Campus-wide visibility without noisy dashboards.',
    summary:
      'Operations leads monitor exceptions, inspect zone occupancy on a 2D campus map, and review advisory briefings.',
    highlights: [
      'Interactive 2D campus floorplan with zone drill-downs',
      'Advisory Morning Briefing and role-scoped Copilot',
      'Append-only audit trail across every portal',
    ],
    metricLabel: 'Oversight',
    metricValue: 'Unified audit trail',
    icon: LayoutDashboard,
  },
];

export function LandingPage() {
  const { signInAsRole } = useAuth();
  const navigate = useNavigate();
  const [activeStepIdx, setActiveStepIdx] = useState(2);
  const [activeRole, setActiveRole] = useState<UserRole>('visitor');

  const currentStep = JOURNEY_STEPS[activeStepIdx];
  const currentRole = ROLE_EXPERIENCES.find((r) => r.role === activeRole) ?? ROLE_EXPERIENCES[0];
  const RoleIcon = currentRole.icon;

  const progressRatio = activeStepIdx / (JOURNEY_STEPS.length - 1);

  const openSelectedPortal = (role: UserRole) => {
    signInAsRole(role);
    navigate(ROLE_HOME_ROUTE[role]);
  };

  return (
    <PublicLayout>
      {/* First Viewport: Editorial Hero + Interactive Journey Demonstration */}
      <section className="ashiato-grid-bg border-b border-[var(--border-subtle)]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <motion.div
              className="lg:col-span-6 space-y-6"
              variants={HERO_CONTAINER}
              initial="hidden"
              animate="visible"
            >
              <motion.p
                variants={HERO_ITEM}
                className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)]"
              >
                {BRAND.name} · {BRAND.subtitle}
              </motion.p>

              <motion.h1
                variants={HERO_ITEM}
                className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[var(--text-primary)] leading-[1.06]"
              >
                {BRAND.tagline}
              </motion.h1>

              <motion.p
                variants={HERO_ITEM}
                className="text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed"
              >
                {BRAND.description}
              </motion.p>

              <motion.div variants={HERO_ITEM} className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/visitor/register">
                  <Button size="lg">
                    Register a Visit
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a href="#journey-demo">
                  <Button variant="outline" size="lg">
                    <Compass className="h-4 w-4" />
                    Explore the Journey
                  </Button>
                </a>
              </motion.div>

              <motion.div
                variants={HERO_ITEM}
                className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-4 text-xs"
              >
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">One Identity</p>
                  <p className="text-[var(--text-muted)] mt-0.5">Opaque QR &amp; NFC pass</p>
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Connected Assets</p>
                  <p className="text-[var(--text-muted)] mt-0.5">Custody &amp; inspections</p>
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">Full Traceability</p>
                  <p className="text-[var(--text-muted)] mt-0.5">Role-enforced audit trail</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Interactive Animated Campus Journey Illustration */}
            <motion.div
              id="journey-demo"
              className="lg:col-span-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)] overflow-hidden"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATIONS.narrative, ease: MOTION_EASE, delay: 0.14 }}
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-5 py-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Interactive Demonstration · Simulated Visit
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  Step {activeStepIdx + 1} / {JOURNEY_STEPS.length}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Animated SVG Journey Path */}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
                  <svg
                    viewBox="0 0 540 116"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Interactive campus journey path from arrival to checkout"
                  >
                    {/* Base architectural path */}
                    <path
                      d="M48 86 L158 46 L274 76 L386 38 L492 70"
                      fill="none"
                      stroke="var(--border-strong)"
                      strokeWidth="2.5"
                      strokeDasharray="5 5"
                    />
                    {/* Animated active path */}
                    <motion.path
                      d="M48 86 L158 46 L274 76 L386 38 L492 70"
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      initial={{ pathLength: 0.5 }}
                      animate={{ pathLength: progressRatio }}
                      transition={{ duration: 0.45, ease: MOTION_EASE }}
                    />
                    {JOURNEY_STEPS.map((step, idx) => {
                      const isReached = idx <= activeStepIdx;
                      const isCurrent = idx === activeStepIdx;
                      return (
                        <g
                          key={step.id}
                          className="cursor-pointer"
                          onClick={() => setActiveStepIdx(idx)}
                          role="button"
                          tabIndex={0}
                          aria-label={`Select step ${idx + 1}: ${step.label}`}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveStepIdx(idx);
                            }
                          }}
                        >
                          <circle
                            cx={step.cx}
                            cy={step.cy}
                            r={isCurrent ? 12 : 9}
                            fill={isReached ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                            stroke={isCurrent ? 'var(--lemon)' : 'var(--border-strong)'}
                            strokeWidth={isCurrent ? 3 : 1.5}
                          />
                          <text
                            x={step.cx}
                            y={step.cy + 24}
                            textAnchor="middle"
                            fontSize="10.5"
                            fontWeight={isCurrent ? '700' : '500'}
                            fill={isCurrent ? 'var(--text-primary)' : 'var(--text-muted)'}
                          >
                            {step.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Step Selector Tabs */}
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Journey steps">
                  {JOURNEY_STEPS.map((step, idx) => {
                    const selected = idx === activeStepIdx;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveStepIdx(idx)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[var(--accent-primary)] text-[#FCFBF7]'
                            : 'bg-[var(--bg-page)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        {idx + 1}. {step.label}
                      </button>
                    );
                  })}
                </div>

                {/* Contextual Step Detail + Associated Digital Pass */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: MOTION_DURATIONS.panel, ease: MOTION_EASE }}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch"
                  >
                    <div className="sm:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Actor: {currentStep.actor}
                        </p>
                        <h2 className="mt-1 text-base font-semibold text-[var(--text-primary)]">
                          {currentStep.label}
                        </h2>
                        <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {currentStep.summary}
                        </p>
                      </div>
                      <p className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                        Asset state: <strong className="text-[var(--text-primary)]">{currentStep.assetState}</strong>
                      </p>
                    </div>

                    <div className="dark sm:col-span-5 rounded-xl bg-[var(--deep-blue)] text-[#FCFBF7] p-4 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#9DBFC1]">
                            Digital Pass
                          </p>
                          <p className="font-mono text-xs font-semibold mt-0.5 text-[#E8D98B]">
                            {currentStep.tokenDisplay}
                          </p>
                        </div>
                        <QrCode className="h-4 w-4 text-[#9DBFC1]" />
                      </div>
                      <div className="my-3">
                        <StatusBadge label={currentStep.passStatus} tone={currentStep.passTone} />
                      </div>
                      <p className="text-[11px] text-[#C6D5D8] truncate">{currentStep.zoneScope}</p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Narrative Section: Connecting People and Laboratory Assets */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-16 lg:py-20 border-b border-[var(--border-subtle)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              Traceable Operations
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
              People, permissions, and equipment stay linked.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Instead of separate visitor logs, spreadsheets, and paper lab registers, ASHIATO binds
              every pass, safety acknowledgement, and asset inspection to a single audit timeline.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            <div className="py-5 flex items-start gap-4">
              <CheckCircle2 className="h-5 w-5 text-[var(--accent-primary)] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Opaque, Revocable Credentials
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  QR and NFC passes hold only a random, time-limited token—never personal contact
                  details—and validate against server-enforced zone rules.
                </p>
              </div>
            </div>
            <div className="py-5 flex items-start gap-4">
              <ClipboardCheck className="h-5 w-5 text-[var(--accent-primary)] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Safety Before Custody
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Laboratory instruments cannot be checked out until required safety acknowledgements
                  are recorded on the visitor&apos;s journey.
                </p>
              </div>
            </div>
            <div className="py-5 flex items-start gap-4">
              <FlaskConical className="h-5 w-5 text-[var(--accent-primary)] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Before &amp; After Condition Accountability
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                  Every checkout and return logs an independent physical inspection. Flagged damage
                  automatically queues a maintenance ticket and compliance alert.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Five-Role Experience Selector */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-16 lg:py-20 border-b border-[var(--border-subtle)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              Five Role-Focused Workspaces
            </p>
            <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Built for each person on campus.
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
            role="tablist"
            aria-label="Campus role experiences"
          >
            {ROLE_EXPERIENCES.map((item) => {
              const selected = item.role === activeRole;
              return (
                <button
                  key={item.role}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveRole(item.role)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--ink)] text-[#FCFBF7] dark:bg-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentRole.role}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: MOTION_DURATIONS.panel, ease: MOTION_EASE }}
            className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                <RoleIcon className="h-4 w-4" />
                <span>{currentRole.label} Workspace</span>
              </div>
              <h3 className="text-2xl font-semibold text-[var(--text-primary)]">
                {currentRole.headline}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {currentRole.summary}
              </p>
              <div className="pt-2">
                <Button onClick={() => openSelectedPortal(currentRole.role)}>
                  Open {currentRole.label} Workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="text-xs text-[var(--text-muted)]">{currentRole.metricLabel}</span>
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {currentRole.metricValue}
                </span>
              </div>
              <ul className="space-y-2.5 text-xs text-[var(--text-secondary)]">
                {currentRole.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Closing Action Section */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
            Ready to trace a visit end to end?
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Start a visitor registration or sign in to any campus operations workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/visitor/register">
            <Button size="lg">Register a Visit</Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="lg">
              Sign In
            </Button>
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
