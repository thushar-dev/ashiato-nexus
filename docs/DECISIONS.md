# GATESYNC — Architecture & Product Decisions

## ADR-001: Official Product Name (`GATESYNC`)
- **Decision:** The platform is named **GATESYNC** across all UI copy, page titles, metadata, package names, and documentation, superseding the `AEGIS ONE` placeholder in the initial blueprint files.
- **Context:** User instruction for HYPERION 2026 PS 1.2 (*Zero-Friction Digital Visitor, Asset & Lab Compliance System*).

## ADR-002: Implementation Phase Sequencing
- **Decision:** Follow `05_IMPLEMENTATION_PHASES.md` ordering: Phase 0 (Setup) → Phase 1 (Design Foundation & Navigable Web Shell) → Phase 2 (Core Operational Workflows & Backend) → Phase 3 (Admin Analytics & 2D Campus Digital Twin) → Phase 4 (FreeLLMAPI Integration) → Phase 5 (Polish, Localization, E2E QA) → Phase 6 (Expo Mobile App).
- **Resolution of conflict:** `README.md` and `04_TECH_ARCHITECTURE.md` label Expo Mobile as "Phase 2" of the product roadmap, while `05_IMPLEMENTATION_PHASES.md` places it at Phase 6 after web & backend contracts stabilize. We follow `05_IMPLEMENTATION_PHASES.md`.

## ADR-003: Single-Page Application Routing Strategy
- **Decision:** Use React Router v7 with a single `index.html` and dedicated page components for all 49 routes in `02_INFORMATION_ARCHITECTURE.md`, with Vite SPA fallback so direct URL access and browser refresh resolve cleanly.

## ADR-005: ASHIATO Customer-Facing Rebrand
- **Decision:** Customer-facing UI, branding, metadata, favicon, and documentation use **ASHIATO** (*"Every step, accounted for."*).
- **Compatibility:** Database filenames (`gatesync.db`), API route paths, persisted `localStorage` keys, and opaque QR token prefixes (`GS-OPQ-...`, `GS-AST-...`) remain preserved for backward compatibility.

[Documentation index](README.md)
