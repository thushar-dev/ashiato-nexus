# 05 — Implementation Phases

## Phase 0 — Repository and agent setup
1. Create Git repository and branch `main`.
2. Add all blueprint documents under `/docs`.
3. Add `.env.example`; never commit `.env`.
4. Initialize React + TypeScript + Vite web app.
5. Initialize FastAPI backend and health endpoint.
6. Add lint, format, typecheck and test commands.
7. Ask the coding agent to inspect the repo and propose a plan before editing.

**Exit gate:** clean install, web app runs, API health check passes, no secrets committed.

## Phase 1 — Design foundation and navigable web shell
1. Implement palette tokens and typography.
2. Build responsive ApplicationShell, Sidebar, Topbar and Breadcrumbs.
3. Implement role-aware navigation.
4. Add all routes and page skeletons.
5. Add dark/light mode and reduced-motion support.
6. Create reusable buttons, inputs, tables, badges, dialogs, toasts and empty states.
7. Add responsive behavior and keyboard focus states.

**Exit gate:** every route opens directly, refresh works, no dead navigation, layout works at mobile/tablet/desktop widths.

## Phase 2 — Core operational workflows (highest priority)
1. Visitor registration and validation.
2. Host approval / rejection.
3. Generate opaque time-bound QR pass.
4. Security pass verification and check-in/out.
5. NextStep journey derived from backend visit state.
6. Lab checklist acknowledgement.
7. Asset inventory and checkout/return.
8. Before/after condition inspection and maintenance ticket.
9. Audit events for every important mutation.

**Exit gate:** complete end-to-end demo can run without AI.

## Phase 3 — Admin analytics and campus experience
1. Seed realistic, clearly labeled demo data.
2. Build overview KPI cards and trend charts.
3. Build visitor, asset, lab and alert analytics.
4. Build Campus Digital Twin as an interactive 2D campus/floorplan first.
5. Add filters, date ranges, drill-down links and exports if time allows.

**Exit gate:** every chart is driven by an API response or explicitly labeled demo fixture; filters work.

## Phase 4 — FreeLLMAPI intelligence
1. Verify FreeLLMAPI is running and inspect its `/v1/models` and API docs.
2. Configure backend adapter and secret environment variables.
3. Test a simple chat completion.
4. Implement Morning Briefing using aggregated, authorized metrics.
5. Validate response schema and show generation timestamp / source metrics.
6. Implement Copilot with role-scoped context.
7. Add timeout, retry, cache, error and offline states.
8. Record model and latency metadata.

**Exit gate:** AI unavailable does not break registration, approvals, QR or asset workflows.

## Phase 5 — Polish and presentation
1. Add restrained Motion transitions and hover states.
2. Add QR scan and success feedback animations.
3. Polish chart legends, tooltips and empty/loading states.
4. Add multilingual UI for English, Kannada and Hindi.
5. Add voice input only if browser/device support is confirmed.
6. Add demo seed/reset script and scripted demo account roles.
7. Rehearse the demo with a clean browser session.

**Exit gate:** the complete story runs reliably in the time allocated to judging.

## Phase 6 — Mobile application
1. Create Expo app with shared design tokens.
2. Implement authentication and role-aware navigation.
3. Build visitor registration, Digital Passport and NextStep.
4. Add native QR scanning for security.
5. Add lab manager asset inspections and photo capture.
6. Add notifications if time permits.
7. Test on both Android and iOS simulators/devices.
8. Reuse backend endpoints; do not create a second business logic layer.

## Time-boxing guidance
For a 24-hour hackathon:
- 0–2h: foundation and design system
- 2–5h: routes and all portal shells
- 5–12h: visitor, approval, QR and asset workflows
- 12–16h: admin analytics and campus map
- 16–19h: AI briefing and Copilot
- 19–22h: responsive polish, accessibility and testing
- 22–24h: demo rehearsal and bug fixes

If time slips, prioritize a complete working workflow over additional decorative features. Mobile is a follow-on phase unless the judging rubric explicitly requires a mobile build.

[Previous](04_TECH_ARCHITECTURE.md) · [Documentation index](README.md) · [Next](06_TEST_PLAN.md)
