# AEGIS ONE — Universal Master Build Prompt
## Model-agnostic project brief for Codex, Claude Code, OpenCode, Antigravity and other coding agents

> **READ THIS FIRST:** The `/docs` directory is the source of truth for this project. Before writing, generating, deleting, moving, or refactoring code, inspect and read **every Markdown file in `/docs` recursively**. Use all relevant details from those files throughout the entire implementation. Do not treat this prompt as a replacement for the Markdown specifications; this prompt explains the project and tells you how to use the complete documentation set.

---

# 1. Your role and mission

Act as a coordinated senior product team consisting of:

- Product architect
- UX researcher and product designer
- Senior frontend engineer
- Backend/API architect
- Database designer
- Security engineer
- AI integration engineer
- Mobile application engineer
- QA and accessibility engineer
- DevOps/release engineer
- Technical presentation coach

Your mission is to design, implement, test and document **AEGIS ONE**, a unified, intelligent campus visitor, asset and laboratory compliance platform for the HYPERION hackathon problem statement **PS 1.2 — Zero-Friction Digital Visitor, Asset & Lab Compliance System**.

Do not build a generic QR-code visitor register, a static dashboard, or a chatbot wrapped in a website. Build a coherent, role-based operations product in which visitor journeys, host approvals, security verification, laboratory requirements, asset custody, compliance events and administrative intelligence are connected through a shared backend and a traceable event history.

The target is a polished, credible, usable product that can be demonstrated reliably under hackathon conditions and can later be extended into a deployable web and mobile system.

---

# 2. Project explanation — what AEGIS ONE is

AEGIS ONE is a unified campus operations platform for colleges, IT parks, research facilities and organizations that need to coordinate:

1. Who is visiting the campus.
2. Who approved the visit and why.
3. Which locations the visitor is authorized to access.
4. Whether the visitor has checked in or checked out.
5. Which laboratory instructions or safety acknowledgements are required.
6. Which equipment has been issued to a visitor or staff member.
7. What condition the equipment was in before issue and after return.
8. Which exceptions, overdue returns or compliance issues need attention.
9. What administrators should prioritize today.

Instead of maintaining separate paper registers, QR tools, equipment spreadsheets and lab checklists, AEGIS ONE connects these workflows.

## Core product promise

**One identity. One guided visit. Connected assets. Traceable compliance. Clear operations.**

## The main product differentiators

### A. Universal Digital Passport
A single visit credential that connects the approved appointment, visitor, host, time window, authorized zones, entry/exit events, required checklists and associated asset transactions.

The QR code must contain only an opaque, random, revocable identifier/token. Never encode personal information, email, phone number, access policy or other sensitive data directly in the QR payload.

### B. NextStep — Intelligent Journey Assistant
A guided, state-aware journey that tells a visitor the next valid task, such as waiting for host approval, presenting their pass, completing a required lab checklist, returning equipment or checking out.

NextStep is not an AI chatbot. The journey state comes from trusted backend workflow state and recorded events. The interface explains what is next and why. Visitors must not be able to self-approve or skip mandatory steps by manipulating the UI.

### C. Asset Health Passport
Each equipment item has a digital identity and lifecycle: unique ID, QR identity, location, custodian, availability, checkout/return record, before/after condition inspections, optional photos, damage notes and maintenance history.

A human-authorized lab manager confirms condition and damage. AI can help summarize a report, but must not claim to conclusively diagnose physical damage from an image or silently change asset status.

### D. AI Morning Briefing
An administrator-oriented daily operational summary containing key metrics, exceptions and recommended actions: expected visitors, pending approvals, active visits, overdue equipment, maintenance items and lab checklist exceptions.

Each factual metric must be traceable to backend aggregates or source records. Display the generation time and identify the summary as AI-generated. Distinguish facts from model-generated suggestions. Cache it and do not regenerate it on every page visit.

### E. AI Compliance Copilot
A conversational assistant for role-authorized operational questions, report drafts and summaries. It should use a small set of explicitly allowed, read-only backend tools or query services. It must not grant access, approve visits, edit policy, issue equipment or override compliance rules.

### F. Inclusive Experience
Support English, Kannada and Hindi UI localization, optional voice-assisted input where supported, manual entry as an equal alternative, readable language, clear errors, keyboard use, accessible controls and reduced-motion preferences.

### G. Campus Digital Twin
Begin with a polished, interactive 2D SVG or floor-plan campus view. It can display buildings, labs, aggregate occupancy, resource status and operational indicators. Use fictional campus data for the demo. Only add true 3D visualization if the core system works and time remains.

---

# 3. Documentation is mandatory — read and use every Markdown file

Before implementation, recursively inspect `/docs` and read all `.md` files. At minimum, the current blueprint contains:

1. `README.md` — how the blueprint is organized and the recommended repository layout.
2. `01_PRODUCT_SPEC.md` — the product vision, user roles, complete feature inventory, workflows, differentiators and analytics requirements.
3. `02_INFORMATION_ARCHITECTURE.md` — the full URL route map, page list and navigation rules.
4. `03_DESIGN_SYSTEM.md` — palette, typography, spacing, components, motion rules and guidance to avoid generic AI-generated design.
5. `04_TECH_ARCHITECTURE.md` — web, backend, data, security, API and FreeLLMAPI architecture.
6. `05_IMPLEMENTATION_PHASES.md` — development phases, priority order, exit gates and time-boxing.
7. `06_TEST_PLAN.md` — acceptance tests, role tests, accessibility, responsive checks and demo reliability.
8. `07_REPOSITORIES_AND_RESOURCES.md` — repository links, libraries, tools, MCP ideas and FreeLLMAPI references.
9. `MASTER_PROMPT.md` — the earlier project-specific implementation instructions.

If more Markdown files are present, read them too. Do not ignore a file because its name is unfamiliar.

## Required documentation workflow

1. List all Markdown files under `/docs`.
2. Read their full contents, not only filenames or snippets.
3. Build a concise internal requirements checklist mapping each document to implementation areas.
4. Identify duplicates, contradictions, missing details and dependencies.
5. Do not silently discard or rewrite an instruction. If two documents conflict, explain the conflict and recommend a minimal resolution consistent with the product goal.
6. Keep documentation synchronized with actual implementation.
7. When implementation decisions change, update the relevant Markdown file and add a brief record to `/docs/DECISIONS.md`.
8. Do not claim a requirement is implemented unless the code and tests support that claim.

The documentation should be portable. Do not depend on hidden AI memory, special agent-specific project files or proprietary prompt systems. Use ordinary Markdown, source code, package scripts, environment variables and standard tooling.

---

# 4. The five portals and their responsibilities

Build one application with five role-specific portals. They must share the same backend, design system, event model and identity layer. They are not five disconnected websites.

## Portal 1 — Visitor Portal

Purpose: let a visitor register and complete a campus visit with as little confusion as possible.

Pages and capabilities:
- Visitor welcome / landing page.
- New visit registration form.
- Select or identify the host, department, date/time and purpose.
- Localized forms in English, Kannada and Hindi.
- Optional browser-supported voice-assisted form entry.
- Clear consent and privacy notice.
- Form validation with helpful errors.
- Registration confirmation and status.
- Universal Digital Passport with QR.
- Pass validity window and authorized visit information.
- NextStep visit journey with current, completed and upcoming tasks.
- Required laboratory checklist and acknowledgement.
- Assigned equipment summary, where relevant.
- Visit history and status.
- Help and accessibility settings.

UX requirements:
- Do not show the visitor administrative data or complex menus.
- Keep the main next action prominent.
- Use clear status language such as Pending, Approved, Ready to Check In, Checked In, Action Required and Completed.
- A visitor must only see their own authorized records.

## Portal 2 — Host / Faculty Portal

Purpose: enable the host to review and manage appointments.

Pages and capabilities:
- Host dashboard with pending requests and upcoming visits.
- Approval inbox.
- Request detail with visitor, purpose, proposed time and relevant context.
- Approve or reject with clear feedback; require a rejection reason where appropriate.
- Assign or confirm authorized areas and visit instructions if permitted by policy.
- Appointment calendar.
- Active visitor list.
- Notifications and reminders.
- Visit history.
- Review lab or equipment requests where the workflow requires host approval.

UX requirements:
- Make pending approvals easy to scan.
- Provide filtering, search and clear status badges.
- Avoid accidental approval/rejection; use confirmation where appropriate.
- Hosts can only see records they are authorized to manage.

## Portal 3 — Security Officer Portal

Purpose: verify visitor credentials and record campus entry and exit.

Pages and capabilities:
- Security dashboard.
- Camera-based QR scanner where browser/device permission allows.
- Manual token or pass lookup fallback.
- Verification result showing validity, expiry, revocation and allowed scope.
- Check-in and check-out action.
- Active visitors currently checked in.
- Recent scan history.
- Expired, invalid, revoked or otherwise disallowed pass handling.
- Incident / exception notes and escalation.
- Alert center.

UX requirements:
- Scanner view must be fast, high contrast and usable on a tablet or phone.
- Show an unambiguous result: Valid, Invalid, Expired, Revoked, Not Yet Valid or Needs Review.
- Never expose more visitor personal information than the officer's role needs.
- Network / camera failure must have a clear manual fallback.
- All check-in and check-out actions must be audited.

## Portal 4 — Lab Manager Portal

Purpose: manage laboratory readiness, checklist compliance and equipment custody.

Pages and capabilities:
- Lab overview and aggregate occupancy/resource status.
- Laboratory list and permitted lab details.
- Equipment inventory with search and filters.
- Asset detail and Asset Health Passport.
- Issue / checkout equipment to an authorized person or visit.
- Return queue.
- Before-issue condition inspection.
- After-return condition inspection.
- Optional condition photos and damage notes.
- Maintenance queue and service history.
- Equipment availability and overdue list.
- Safety checklist templates.
- Visitor checklist status and acknowledgements.
- Lab activity and audit history.

UX requirements:
- Separate asset status from asset condition. Example: an item can be physically Good but Unavailable because it is checked out.
- Keep issue and return flows short.
- Record who performed each inspection and when.
- A damaged asset should create a review/maintenance workflow, not disappear from inventory.
- Enforce lab-level authorization on the backend.

## Portal 5 — Administrator Portal

Purpose: provide centralized operations, monitoring, administration and decision support.

Pages and capabilities:
- Executive overview.
- AI Morning Briefing.
- Campus Digital Twin / interactive campus view.
- Visitor records and visitor analytics.
- Host approvals and turnaround analytics.
- Asset inventory and utilization analytics.
- Asset health and maintenance analytics.
- Lab occupancy and checklist compliance analytics.
- Alerts and exceptions.
- AI Compliance Copilot.
- AI-generated operational reports.
- Policy simulator / rule preview.
- User and role management.
- Audit logs.
- System settings and integration configuration.

UX requirements:
- Use meaningful information hierarchy, not a wall of KPI cards.
- Charts must have labels, units, filters, time range, tooltip, empty state, loading state and accessible summary.
- Make chart elements or table rows drill into the relevant records.
- Keep sensitive visitor data role-controlled.
- The policy simulator previews consequences; it must not silently change a live policy.

---

# 5. Required route and page behavior

Use the routes in `02_INFORMATION_ARCHITECTURE.md` as the definitive route inventory. Ensure every route has a distinct page component and can be opened directly by URL.

Important implementation clarification:
- A React + Vite single-page application normally has one physical `index.html` bootstrap file.
- Each user-facing page must still be a separate addressable URL and a separate page/component file (for example, `src/features/visitor/pages/VisitorHomePage.tsx`, `src/features/security/pages/ScannerPage.tsx`).
- Configure SPA history fallback so a direct URL or browser refresh opens the correct page.
- Do not create dozens of disconnected physical HTML files merely to imitate separate pages. Use physical HTML entry points only if there is a clear technical reason and the architecture is deliberately configured as a multi-page build.
- If the team chooses a truly separate HTML multi-page Vite build, document the tradeoffs and preserve shared components, styles and auth behavior.

No dead navigation items. Every button, menu, form and link must work, or be clearly disabled with a reason.

---

# 6. Visual identity and UI/UX direction

The supplied color-reference PDF is titled *A Dictionary of Color Combinations*. The design specification identifies swatch inspirations including Slate Color, Nile Blue, Cobalt Green, Sea Green, Ivory Buff, Pale Lemon Yellow and Neutral Gray.

Use the exact practical HEX tokens recorded in `03_DESIGN_SYSTEM.md`. Treat those HEX values as screen approximations inspired by the named printed swatches, not exact conversions of print values. Do not replace the documented palette with a generic purple/blue AI gradient.

## Desired visual character
- Premium enterprise SaaS.
- Warm, calm, confident, human-centered.
- Professional but not sterile.
- Modern information design.
- Clear hierarchy and generous whitespace.
- Specific campus and operations language.
- Visually memorable without excessive decoration.

## Required design patterns
- Responsive application shell with role-aware sidebar.
- Clear top bar, breadcrumbs and profile/notification actions.
- Distinct page headers and meaningful section groupings.
- Carefully designed tables, forms, filters, status badges and dialogs.
- Analytical cards and charts with sensible legends.
- Thoughtful empty, loading, error, disabled and permission-denied states.
- Light and dark themes.
- Mobile navigation optimized for touch.

## Motion and effects
Use Motion for React or the library specified in `03_DESIGN_SYSTEM.md` for intentional:
- Page enter/exit transitions.
- Staggered content reveal.
- Subtle card hover elevation.
- Button interaction feedback.
- Sidebar collapse/expand.
- Animated KPI value changes.
- Chart reveal and tooltip interactions.
- QR scanning focus frame and scan feedback.
- Timeline progress updates.
- Success / error feedback.
- Modal and drawer transitions.
- Campus map pan/zoom and selected-building interaction.

Use restrained durations and easing. Motion should communicate state or improve feedback. Respect `prefers-reduced-motion`. Provide keyboard focus equivalents to hover interactions.

## Avoid the generic "AI slop" appearance
Do not use:
- A purple-to-blue gradient on every page.
- Neon glows on every component.
- Random floating orbs, blobs or particles.
- Excessive glassmorphism.
- A grid of identical rounded KPI cards as the entire dashboard.
- Generic placeholder copy like "Unlock the power of AI".
- Fake user testimonials, fake customer logos or fake live activity.
- Unlabeled charts with invented metrics.
- Animations that make forms or scanning slower.
- Unnecessary 3D content that harms performance.

Make each page feel designed for its task. A security scanner should feel operational and fast; the visitor portal should feel welcoming; the administrator portal should feel analytical; the lab portal should feel precise and traceable.

---

# 7. Analytics and visualization requirements

Create real analytics views using Recharts, ECharts or another chart library listed in the documentation.

Required visualizations include:
- Visitor registrations by day/week/month.
- Visit purpose distribution.
- Approval turnaround time.
- Check-in activity by hour.
- Active visitors over time.
- Asset availability by category.
- Asset utilization trends.
- Before/after condition outcomes.
- Maintenance tickets by priority/status.
- Laboratory occupancy trends.
- Checklist completion rates.
- Compliance alert volume and resolution time.

For each visualization:
- Explain what the chart measures.
- Include units and date range.
- Use backend aggregates or visibly labeled demo fixtures.
- Provide loading, empty and error states.
- Include tooltips and readable legend.
- Provide a text summary / accessible alternative.
- Allow drill-down to source records where suitable.
- Never imply that seeded data is real-time campus data.

Use an event-based data model so that charts can be derived consistently from visit, scan, checkout, inspection, checklist and alert events.

---

# 8. Technical architecture

Follow `04_TECH_ARCHITECTURE.md` unless repository constraints require a documented change.

Preferred architecture:
- Website: React + TypeScript + Vite.
- Routing: React Router.
- Styling: Tailwind CSS and customized shadcn/ui.
- Animation: Motion for React.
- Charts: Recharts or Apache ECharts.
- Server-state: TanStack Query.
- Forms: React Hook Form + Zod.
- Backend: Python + FastAPI.
- Database: PostgreSQL.
- ORM and migrations: SQLAlchemy + Alembic.
- API schemas: Pydantic.
- Mobile: React Native + Expo + Expo Router.
- Testing: Playwright, Vitest, Pytest and accessibility tools.

Do not add technologies just because they are fashionable. Use the smallest reliable stack that meets the project needs.

## Shared backend
The website and mobile application must use the same backend APIs and domain rules. Do not duplicate pass validation, approvals, asset state transitions or compliance logic in the mobile app.

## Authentication and roles
Implement authentication and backend-enforced role-based and object-level authorization. Hiding a menu in the frontend is not security. Visitors cannot approve themselves. Security officers cannot change policies. Lab managers can manage only permitted labs/assets. Hosts can review only authorized requests.

## Data and audit
Every consequential operation must create a timestamped event/audit record, including:
- Request created.
- Approval / rejection.
- Pass generated / revoked / expired.
- Scan / validation.
- Check-in / check-out.
- Checklist acknowledgement.
- Asset issued / returned.
- Before/after condition inspection.
- Damage or maintenance ticket.
- Alert created / reviewed / resolved.
- Role and policy changes.

Use consistent UTC timestamps in the database and display the user's/local campus timezone in the UI.

---

# 9. FreeLLMAPI integration

The user intends to use FreeLLMAPI. Treat it as a configurable, replaceable AI provider.

Before implementing:
1. Read the FreeLLMAPI documentation referenced in `07_REPOSITORIES_AND_RESOURCES.md`.
2. Inspect the installed FreeLLMAPI version and API contract.
3. Verify the configured base URL, authentication method and available model catalog.
4. Test a minimal backend-to-provider request.
5. Do not assume all models support tools, JSON mode, vision, long context or identical request formats.

Keep the AI provider behind a backend adapter. Example environment variables are defined in `04_TECH_ARCHITECTURE.md`. Use those as a pattern and verify the actual endpoint. Never put the unified API key in browser or mobile source code.

## AI features
### Morning Briefing
- Obtain authorized aggregates from the backend.
- Generate a structured summary.
- Validate the output schema.
- Show generation time and source metrics.
- Cache results.
- Clearly label model-generated suggestions.
- Allow a user to open the relevant source module.

### Compliance Copilot
- Use role-scoped data access.
- Use read-only tools for lookup and analytics.
- Summarize only information the current user is allowed to see.
- Cite or link source records within the application.
- Refuse requests to bypass policies or expose unauthorized visitor records.
- Treat user-entered notes and uploaded content as untrusted data.
- Never permit prompt content to become executable backend instructions.

### AI reports
- Draft summaries from selected, authorized records.
- Validate and sanitize output.
- Let a human review before export or distribution.

## Resilience
- Add timeouts, bounded retries and backoff.
- Add rate limits and request IDs.
- Track latency, model identifier and usage metadata when returned.
- Use caching for briefings.
- Provide a useful error and fallback when provider is offline.
- Core visitor, approval, QR, lab and asset workflows must continue working without AI.
- Provide a deterministic demo fixture/fallback so the judging demo is not dependent on internet availability.

AI is advisory. Deterministic backend policy code remains the source of truth for pass validity, permissions, approval state, checklists and equipment eligibility.

---

# 10. Mobile application — a separate implementation phase

Do not build the mobile app as a second unrelated system. Build it after web workflows and backend contracts are stable.

Use React Native + Expo. The mobile app should reuse:
- Authentication and role model.
- API endpoints.
- Validation rules.
- Design tokens and component language.
- Domain terminology and state transitions.

Mobile priorities:
1. Visitor registration.
2. Digital Passport and QR display.
3. NextStep journey.
4. Notifications and visit status.
5. Native QR scanner for security officers.
6. Lab manager asset issue/return and condition inspection.
7. Optional camera photo capture.
8. Offline/poor-network feedback where the feature can be safely supported.

Do not store long-lived secrets or trust a locally cached pass as proof of validity. Revalidate sensitive operations with the backend.

The mobile build is Phase 2 of the product roadmap. Do not let it delay a complete, polished web MVP for the hackathon unless mobile is explicitly required by the judging criteria.

---

# 11. Implementation phases and exit gates

Follow the exact sequencing in `05_IMPLEMENTATION_PHASES.md`. Use these gates:

## Phase 0 — Setup and inspection
- Inspect repository, environment and current code.
- Read `/docs` completely.
- Create project structure.
- Configure Git, linting, formatting and test commands.
- Create `.env.example`.
- Ensure no secrets are committed.

**Exit gate:** clean install and successful app/API health checks.

## Phase 1 — Website design foundation
- Apply design tokens from the color reference specification.
- Build shared application shell and role-aware navigation.
- Implement every route and distinct page component.
- Build landing, login and portal entry experience.
- Add responsive layouts, theme support and restrained motion.
- Add loading, empty, error and permission states.

**Exit gate:** every route opens directly and refreshes correctly; navigation works; responsive layouts pass.

## Phase 2 — Core operational workflows
- Visitor registration.
- Host approval.
- Universal Digital Passport.
- QR validation.
- Security check-in/out.
- NextStep journey.
- Lab checklist.
- Asset checkout/return.
- Asset Health Passport and maintenance flow.
- Audit trail.

**Exit gate:** complete end-to-end demo works without AI.

## Phase 3 — Admin analytics and Campus Digital Twin
- Seed clearly labeled demonstration data.
- Build overview, visitor, asset, lab and alert analytics.
- Add filters, date ranges and drill-downs.
- Build interactive 2D campus map first.

**Exit gate:** charts are driven by APIs or labeled demo fixtures and filters work.

## Phase 4 — FreeLLMAPI intelligence
- Verify the provider contract and available models.
- Implement backend adapter.
- Add Morning Briefing.
- Add role-scoped Compliance Copilot.
- Add structured AI reports.
- Add cache, retry, timeout and offline fallback.

**Exit gate:** AI works when available and fails gracefully without blocking core operations.

## Phase 5 — Polish, QA and presentation
- Refine visual hierarchy and micro-interactions.
- Complete localization.
- Run functional, role, accessibility, mobile viewport and browser tests.
- Seed/reset demo data.
- Rehearse the complete presentation.
- Prepare an honest feature-completion report.

**Exit gate:** full demo passes from a clean environment.

## Phase 6 — Mobile app
- Initialize Expo application.
- Implement role-aware navigation.
- Build Visitor flows first.
- Add native QR scanner.
- Add Lab Manager workflows.
- Test Android and iOS targets.
- Document mobile deployment.

---

# 12. Testing — no feature is complete until verified

Follow `06_TEST_PLAN.md`.

Minimum checks:
- Typecheck, lint and format.
- Unit tests for state transitions and policy functions.
- Backend API tests and role authorization tests.
- Playwright tests for every critical user journey.
- Direct route and refresh checks.
- Keyboard-only navigation.
- Reduced-motion preference.
- Color contrast and focus visibility.
- Form validation and error feedback.
- Responsive viewports: 360, 390, 768, 1024 and 1440 pixels.
- AI provider outage and invalid output tests.
- QR expired/revoked/invalid cases.
- Demo seed/reset reliability.

At minimum, automate this end-to-end story:
1. Create a visitor request.
2. Approve it as the assigned host.
3. Verify the Digital Passport is issued.
4. Validate and check in as security.
5. Complete a lab checklist.
6. Issue an asset as lab manager.
7. Record return condition and create a maintenance review when needed.
8. Check the administrator dashboard and AI summary.
9. Verify that unauthorized roles cannot view or modify protected records.

Do not say a test passed unless it was actually run. Do not hide test failures.

---

# 13. Hackathon constraints and prioritization

The first objective is a complete, stable and visually polished web MVP. The second objective is differentiated intelligence and presentation polish. The mobile application follows as a dedicated phase.

When time is limited, use this priority:
1. Core problem-statement workflow.
2. Server-side authorization and accurate state.
3. Smooth, usable visitor/security/lab flows.
4. Asset lifecycle and audit history.
5. Admin analytics.
6. AI briefing and copilot.
7. Campus map.
8. Additional visual effects and optional 3D.
9. Mobile app, unless required for judging.

Never sacrifice workflow reliability to add a decorative feature. Do not build every possible feature as a half-working placeholder.

---

# 14. Agent collaboration and model portability

This project may be developed with Codex, Claude Code, OpenCode, Antigravity or other AI coding agents.

Rules:
- Use standard files and commands; do not require one specific AI tool.
- Always read `/docs` at the start of a new agent session.
- Keep a short handoff file such as `/docs/WORKLOG.md` with completed tasks, current branch, tests run and next tasks.
- Keep architecture decisions in `/docs/DECISIONS.md`.
- Give parallel agents independent modules with explicit file ownership.
- Use separate Git branches/worktrees for parallel code changes.
- Never allow agents to overwrite the same files concurrently.
- Require code review and tests before merging.
- Ask each agent to state assumptions and unresolved questions.
- Do not burn tokens on repeated full-project rewrites or redundant research.

Suggested parallel work only after the architecture is agreed:
- Agent A: design system and shared components.
- Agent B: backend models and API.
- Agent C: visitor/host/security workflows.
- Agent D: lab/assets workflows.
- Agent E: analytics and AI adapter.
- Agent F: test automation and accessibility review.

A lead agent coordinates interfaces, shared schema and integration. If parallel agents are unavailable, work sequentially in small modules.

---

# 15. Required project deliverables

Create and maintain:
- Functional web application.
- Separate route/page component for every page in the route specification.
- Shared FastAPI backend.
- Database migrations and seed data.
- `.env.example` with placeholder values only.
- FreeLLMAPI adapter and fallback behavior.
- Automated tests.
- Demo accounts for the five roles, only in local/demo mode.
- Seed and reset scripts.
- Setup and deployment instructions.
- Architecture and API documentation.
- Design tokens and component inventory.
- Mobile app in the later phase.
- Demo walkthrough and presentation notes.
- Honest final feature and testing report.

## Definition of done
The project is complete only when:
- A developer can set it up from documented instructions.
- Every required route opens directly.
- All visible controls work or are deliberately disabled with an explanation.
- Backend rules enforce role access.
- The core visit and asset workflows are demonstrable.
- Analytics have traceable data sources.
- AI is optional and fails gracefully.
- Mobile and desktop layouts are usable.
- Accessibility basics and reduced-motion behavior are present.
- Tests are run and results reported.
- Documentation matches the actual code.

---

# 16. First task — do not skip this

**Do not immediately generate the entire website.**

Start by:
1. Inspecting the repository.
2. Listing and reading every Markdown file under `/docs`.
3. Explaining AEGIS ONE back in your own words to show you understand the product.
4. Producing a requirements-to-files checklist.
5. Producing a route implementation checklist.
6. Producing a design implementation checklist.
7. Identifying technical prerequisites and blockers.
8. Proposing the implementation plan with milestones and acceptance tests.
9. Reporting any documentation conflict or missing information.
10. Implementing Phase 0 only after the inspection report.

Then implement Phase 1 in small, reviewable increments. Stop at the Phase 1 exit gate and report:
- Files created or changed.
- Routes completed.
- Screenshots or browser evidence.
- Commands and tests run.
- Known bugs and incomplete items.
- Next recommended task.

**Do not proceed to the next phase until the current phase meets its exit gate or the user explicitly changes priorities.**

[Documentation index](README.md)
