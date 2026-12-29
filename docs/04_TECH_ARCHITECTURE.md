# 04 — Technical Architecture

## Recommended stack
### Web
- React + TypeScript + Vite
- React Router
- Tailwind CSS + shadcn/ui (customize; do not ship the default look unchanged)
- Motion for React
- Recharts for charts
- TanStack Query for server state
- React Hook Form + Zod for forms and validation
- Lucide React icons

### Backend
- Python + FastAPI
- PostgreSQL
- SQLAlchemy + Alembic migrations
- Pydantic schemas
- JWT or secure session authentication
- Role-based authorization enforced on the server
- Object storage for inspection photos (local dev storage is acceptable initially)

### Mobile — Phase 2
- React Native + Expo
- Expo Router
- Shared API contracts and validation schemas where practical
- Native camera / QR scanning
- Push notifications only after core workflows are stable

### Optional campus map / digital twin
Start with a polished 2D SVG / MapLibre floorplan or campus map. Use React Three Fiber only if a true 3D model materially improves the demo and time permits.

## Backend domains
- identity: users, roles, permissions
- visits: visitor profiles, visit requests, approvals, visit state
- passes: opaque QR tokens, expiry, revocation, scan events
- labs: labs, occupancy, checklists, acknowledgements
- assets: assets, assignments, condition inspections, maintenance
- alerts: alert rules, events, resolution
- analytics: aggregate queries
- audit: append-only audit events
- ai: briefings, copilot conversations, model metadata

## Key entities
User, Role, Permission, VisitorProfile, VisitRequest, VisitApproval, VisitPass, VisitEvent, Lab, ChecklistTemplate, ChecklistResponse, Asset, AssetAssignment, AssetInspection, MaintenanceTicket, Alert, AuditEvent, Briefing, AIConversation.

## Security requirements
- Enforce role and object-level access on every protected API endpoint.
- QR tokens must be random, opaque, revocable and time-limited.
- Never encode visitor PII in a QR code.
- Store passwords using a modern password hash; never plaintext.
- Keep API secrets in server environment variables / secret manager.
- Apply rate limits to authentication, QR validation and AI endpoints.
- Validate uploads by size, MIME type and authorization.
- Log sensitive actions without logging secrets or unnecessary PII.
- Use HTTPS in deployed environments.
- AI output must never grant access, approve visitors, or mutate policy without a human-authorized workflow.

## FreeLLMAPI integration
Treat FreeLLMAPI as a replaceable OpenAI-compatible provider behind a backend adapter.

Environment variables:
```env
FREELLMAPI_BASE_URL=http://localhost:3001/v1
FREELLMAPI_API_KEY=replace_me
FREELLMAPI_MODEL=auto
```

Backend only:
- Use the official OpenAI SDK pointed at the configured base URL, after verifying the installed FreeLLMAPI version and endpoint contract.
- Send requests to the provider from the backend, never directly from browser/mobile clients.
- Use structured prompts and request JSON output where supported.
- Validate model output with Pydantic / Zod before displaying it.
- Add timeout, retry with backoff, request IDs and graceful fallback.
- Keep prompts concise and send only the minimum authorized, preferably aggregated, data.
- Cache daily briefings and avoid regenerating them on every page view.
- Record model, request time, latency, token usage if available, and failure status.
- Do not assume every model supports tools, JSON mode, vision or long context. Check the live model catalog and test selected capabilities.

Use AI for:
1. Morning briefing summaries from server-generated aggregates.
2. Copilot explanations of permitted operational records.
3. Drafting reports and summarizing incident notes.

Keep deterministic business rules in backend code:
- pass validity
- host approval
- access permissions
- checklist completion requirements
- asset checkout eligibility
- role authorization

AI is advisory, not the source of truth.

## API design examples
- `POST /api/v1/visits`
- `GET /api/v1/visits/{visit_id}`
- `POST /api/v1/visits/{visit_id}/approve`
- `POST /api/v1/passes/verify`
- `POST /api/v1/passes/{pass_id}/check-in`
- `POST /api/v1/passes/{pass_id}/check-out`
- `GET /api/v1/assets`
- `POST /api/v1/assets/{asset_id}/checkout`
- `POST /api/v1/assets/{asset_id}/inspection`
- `POST /api/v1/assets/{asset_id}/return`
- `GET /api/v1/analytics/overview`
- `GET /api/v1/analytics/assets`
- `GET /api/v1/analytics/labs`
- `POST /api/v1/ai/briefings`
- `POST /api/v1/ai/copilot`

All endpoints need schemas, validation, authorization, consistent error responses and tests.

[Previous](03_DESIGN_SYSTEM.md) · [Documentation index](README.md) · [Next](05_IMPLEMENTATION_PHASES.md)
