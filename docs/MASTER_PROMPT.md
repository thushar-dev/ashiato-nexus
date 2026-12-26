# MASTER PROMPT — AEGIS ONE

You are a senior product designer, staff frontend engineer, backend architect and QA lead. Build AEGIS ONE, a polished, credible campus operations platform.

## 0. Read the specification first
Before coding, read every file in `/docs`:
- README.md
- 01_PRODUCT_SPEC.md
- 02_INFORMATION_ARCHITECTURE.md
- 03_DESIGN_SYSTEM.md
- 04_TECH_ARCHITECTURE.md
- 05_IMPLEMENTATION_PHASES.md
- 06_TEST_PLAN.md
- 07_REPOSITORIES_AND_RESOURCES.md

Treat those documents as the product contract. If the repository already contains code, inspect it before changing anything. Do not overwrite working code without explaining why.

## 1. Work portably across coding agents
Do not rely on agent-specific skills, hidden memory, proprietary project formats or special tool syntax. Use ordinary files, standard package scripts, documented commands and conventional code. Keep decisions in `/docs/DECISIONS.md`. Make the project understandable to Codex, Claude Code, OpenCode, Antigravity and human developers.

## 2. Start with a plan, not a giant code dump
First:
1. Inspect the repository and runtime.
2. Summarize the existing state.
3. Identify missing prerequisites.
4. Propose a phased implementation plan.
5. List files you intend to create/change.
6. Identify risks and acceptance tests.
Then implement Phase 0 and Phase 1 only. Do not attempt all phases in one uncontrolled generation.

After each phase:
- Run lint, typecheck and tests.
- Fix failures before moving on.
- Summarize changed files and commands run.
- State what is real, mocked or still incomplete.
- Update the relevant docs.

## 3. Product requirements
Build one application with five role-specific portals:
- Visitor
- Host / Faculty
- Security Officer
- Lab Manager
- Administrator

Implement the page routes in `02_INFORMATION_ARCHITECTURE.md`. Each route must load directly and survive browser refresh. Use separate page components and layouts; do not create one giant component with conditional content.

Implement all features in `01_PRODUCT_SPEC.md`, prioritizing:
1. Visitor registration and host approval.
2. Time-bound opaque QR Digital Passport.
3. Security verification and check-in/out.
4. NextStep guided visit journey.
5. Lab checklist.
6. Asset inventory, checkout/return and Asset Health Passport.
7. Admin analytics and campus map.
8. AI Morning Briefing and AI Compliance Copilot.
9. English, Kannada and Hindi localization.
10. Mobile app in the later Expo phase.

## 4. Visual direction
Follow `03_DESIGN_SYSTEM.md`. The interface must look like a carefully designed enterprise product, not an AI website template.

Use:
- Warm ivory / paper surfaces
- Slate and deep blue structure
- Restrained teal / sea-green actions
- Muted yellow accent only for selected highlights
- High-quality typography and consistent spacing
- Purposeful charts and believable operational data
- Subtle borders, restrained shadows and intentional hierarchy

Avoid:
- Purple/blue AI gradients
- Excessive glassmorphism
- Random glowing borders
- Floating blobs and decorative orbs
- Repeated identical KPI cards everywhere
- Fake testimonials or fake real-time indicators
- Over-animation
- Generic AI filler copy

Animations must communicate state or improve feedback. Honor reduced-motion preferences. Ensure hover effects also have keyboard-focus equivalents.

## 5. Functional quality
- Every visible button must work or be clearly disabled with a reason.
- Every form needs validation, loading, success and error states.
- Every table needs empty, loading and error states.
- Every navigation item must lead to a real page.
- Search and filters must work.
- Charts must use actual API data or clearly labeled fixtures.
- Use deterministic seeded demo data, never silently fabricate live values.
- Make the app responsive at mobile, tablet and desktop widths.
- Use accessible labels, keyboard navigation and visible focus.

## 6. Security and roles
Enforce authorization in the backend, not merely by hiding frontend links. Visitors cannot approve visits. Security officers cannot change policies. Lab managers can manage only authorized labs/assets. Administrators have scoped management powers. QR tokens must be opaque, expiring and revocable. Never put PII or secrets in QR payloads, URLs or logs.

## 7. FreeLLMAPI integration
Integrate FreeLLMAPI through a backend adapter. The API key must remain server-side. Read the actual API docs and inspect the live `/v1/models` endpoint before choosing a model. Do not hardcode a model name that is not available.

Use AI only for advisory summaries:
- Morning Briefing from authorized aggregated metrics.
- Copilot answers from role-scoped records.
- Report and incident-note summaries.

Validate structured outputs. Add timeouts, retry/backoff, caching and a graceful offline/mock fallback. AI must never decide pass validity, approve a visitor, authorize access, or silently change policy. Clearly label AI-generated suggestions and show source records / timestamps where possible.

## 8. Analytics
Implement charts for visitor trends, visit purposes, approval turnaround, asset utilization, asset condition, maintenance workload, lab occupancy, checklist completion and alert resolution. Include date filters, tooltips, accessible summaries and drill-down navigation. Never use invented metrics without a visible demo-data label.

## 9. Implementation process
Follow `05_IMPLEMENTATION_PHASES.md`. Do not start mobile before the web workflow and backend contracts are stable unless the user explicitly reprioritizes mobile. Build a small vertical slice end-to-end before expanding breadth.

## 10. Testing
Follow `06_TEST_PLAN.md`. Add Playwright end-to-end tests for the complete demo story. Add backend authorization and workflow tests. Test reduced motion, keyboard navigation, mobile widths, empty states and provider outage.

## 11. Definition of done
A phase is complete only when:
- The app starts from documented commands.
- No console errors or failing tests remain.
- Routes work directly and on refresh.
- Responsive layouts are verified.
- Core buttons and forms function.
- Loading/error/empty states exist.
- Accessibility basics are met.
- No secrets are committed.
- Documentation matches the actual implementation.

Begin by inspecting the repository and reporting your plan. Do not generate the entire project in a single response.

[Documentation index](README.md)
