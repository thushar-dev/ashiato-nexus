# AEGIS ONE — Build Blueprint

A portable, model-agnostic specification for building the AEGIS ONE campus operations platform.

## Read in this order
1. `01_PRODUCT_SPEC.md` — product goals, roles and features.
2. `02_INFORMATION_ARCHITECTURE.md` — pages, routes and navigation.
3. `03_DESIGN_SYSTEM.md` — colors, typography, motion and interaction rules.
4. `04_TECH_ARCHITECTURE.md` — web, API, database, AI and mobile architecture.
5. `05_IMPLEMENTATION_PHASES.md` — build order and milestones.
6. `06_TEST_PLAN.md` — manual, automated, accessibility and demo tests.
7. `07_REPOSITORIES_AND_RESOURCES.md` — vetted starting points and documentation.
8. `MASTER_PROMPT.md` — paste into Codex, Claude Code, OpenCode, Antigravity or another coding agent.

## Non-negotiable product rules
- Build working workflows, not a static dashboard mockup.
- Every portal/page must have its own route and page component.
- Use one shared design system and shared backend.
- Do not expose FreeLLMAPI keys in browser code. Call AI through the backend.
- Do not invent live campus data. Label seeded/demo data clearly.
- Keep core workflows usable if the AI provider is unavailable.
- Prefer restrained, purposeful motion over animation everywhere.
- Optimize for a strong live demo, keyboard accessibility and mobile layouts.

## Suggested repository structure
```text
aegis-one/
  apps/
    web/
      public/
      src/
        app/
        components/
        features/
          visitor/
          host/
          security/
          laboratory/
          admin/
        pages/
        layouts/
        styles/
        lib/
    mobile/                 # Phase 2: Expo app
  backend/
    app/
      api/
      core/
      models/
      schemas/
      services/
      integrations/
        freellmapi/
    tests/
  docs/
  e2e/
  .env.example
  README.md
```

[Project overview](../README.md)
