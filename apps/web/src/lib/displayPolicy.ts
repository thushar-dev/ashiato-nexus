// Used by VisitorJourneyPage.tsx, ApplicationShell.tsx, displayPolicy.test.ts.
/**
 * Global Display Policy for AEGIS ONE / ASHIATO.
 *
 * Ensures internal database primary keys, user IDs (usr-vis-*, usr-*),
 * UUIDs, and raw technical identifiers are never rendered in user-facing UI,
 * while preserving them for API calls, routing, and React keys.
 */

const INTERNAL_ID_PATTERNS: RegExp[] = [
  /^usr-[a-z0-9-]+$/i,
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
  /^[0-9a-f]{24,}$/i,
  /^(VST|ATT|REG|EVT|AST|LON|ALT|MNT|CHK|AUD|INC|TKT)-[0-9A-Z-]+$/i,
  /^aud-[0-9a-z-]+$/i,
];

export function isInternalIdentifier(value: string | null | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return INTERNAL_ID_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function sanitizeDisplayText(
  value: string | null | undefined,
  fallback = '',
): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null') return fallback;
  if (isInternalIdentifier(trimmed)) return fallback;
  return trimmed;
}

export function getDisplayUserName(
  user: { name?: string | null; roleLabel?: string | null } | null | undefined,
): string {
  const safeName = sanitizeDisplayText(user?.name);
  if (safeName) return safeName;
  const safeRole = sanitizeDisplayText(user?.roleLabel);
  return safeRole || 'Visitor';
}

export function getDisplayPortalLabel(roleLabel: string | null | undefined): string {
  const safeRole = sanitizeDisplayText(roleLabel, 'Visitor');
  return safeRole.endsWith('Portal') ? safeRole : `${safeRole} Portal`;
}

export function getUserInitials(name: string | null | undefined): string {
  const safe = sanitizeDisplayText(name);
  if (!safe) return 'V';
  const parts = safe.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatEventTypeLabel(eventType: string | null | undefined): string {
  if (!eventType) return 'Activity';
  return eventType
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
