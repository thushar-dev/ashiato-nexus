# 06 — Testing and Quality Plan

## Automated checks
Web:
- TypeScript typecheck
- ESLint
- Unit tests with Vitest
- Component tests with React Testing Library
- End-to-end tests with Playwright

Backend:
- Pytest
- API integration tests
- Authorization tests for every role
- Database migration tests
- AI adapter contract tests with mocked provider responses

## Critical acceptance tests
### Visitor
- Required fields validate.
- Registration creates a pending request.
- Visitor cannot approve their own visit.
- Pass appears only after approval.
- Pass expires and can be revoked.
- Journey timeline reflects server state.
- Visitor cannot access another visitor's private record.

### Host
- Host sees only requests they are authorized to review.
- Approval and rejection require a valid reason / action.
- Duplicate approval submissions are safely handled.
- Approval event is audited.

### Security
- Valid pass in its time window verifies.
- Expired, revoked, malformed and already-used restricted passes are handled correctly.
- Check-in and check-out create timestamped events.
- Security role cannot edit host or administrator policy.

### Lab manager
- Asset cannot be checked out when unavailable or unauthorized.
- Return inspection is stored separately from checkout inspection.
- Damage report creates a maintenance item.
- Asset history is visible and auditable.

### Administrator and AI
- Analytics match seeded/API data.
- Filters update chart data.
- AI briefing displays its generation time and source metrics.
- Copilot respects role permissions.
- Prompt injection in user-entered notes cannot override system rules.
- Provider outage shows a useful fallback and does not block core operations.
- AI suggestions never automatically approve access or alter policy.

## UX and accessibility
- Test keyboard-only navigation.
- Visible focus on every interactive control.
- Form labels and errors are associated correctly.
- Color is not the only way to communicate status.
- Reduced-motion preference disables nonessential animation.
- Test contrast for text and status indicators.
- Test at 360px, 390px, 768px, 1024px and 1440px widths.
- Test zoom at 200%.
- Verify chart summaries are available without relying only on color.

## Demo reliability
- Seed script creates predictable demo data.
- Reset script restores known initial state.
- Demo accounts exist for all five roles.
- No dependency on a real campus identity system.
- No network-dependent feature blocks the main demo.
- AI responses have a deterministic mock fallback for judging.
- Rehearse the full demo at least three times.

[Previous](05_IMPLEMENTATION_PHASES.md) · [Documentation index](README.md) · [Next](07_REPOSITORIES_AND_RESOURCES.md)
