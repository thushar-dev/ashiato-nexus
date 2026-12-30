// Regression checks for display policy rules.
import { describe, expect, it } from 'vitest';
import {
  formatEventTypeLabel,
  getDisplayPortalLabel,
  getDisplayUserName,
  getUserInitials,
  isInternalIdentifier,
  sanitizeDisplayText,
} from './displayPolicy';

describe('displayPolicy', () => {
  it('detects internal user and entity identifiers', () => {
    expect(isInternalIdentifier('usr-vis-81b69e6c11dc29a6e29fde163eff7128')).toBe(true);
    expect(isInternalIdentifier('usr-hst-01')).toBe(true);
    expect(isInternalIdentifier('VST-2026-DF63')).toBe(true);
    expect(isInternalIdentifier('ATT-2026-001')).toBe(true);
    expect(isInternalIdentifier('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(isInternalIdentifier('Raju')).toBe(false);
    expect(isInternalIdentifier('Dr. Vikram Kulkarni')).toBe(false);
  });

  it('sanitizes null, undefined, and internal IDs', () => {
    expect(sanitizeDisplayText('usr-vis-1234', 'Visitor')).toBe('Visitor');
    expect(sanitizeDisplayText('undefined', 'Visitor')).toBe('Visitor');
    expect(sanitizeDisplayText(undefined, 'Visitor')).toBe('Visitor');
    expect(sanitizeDisplayText('  null  ', 'Visitor')).toBe('Visitor');
    expect(sanitizeDisplayText('   ', 'Visitor')).toBe('Visitor');
    expect(sanitizeDisplayText(null, 'Visitor')).toBe('Visitor');
    expect(sanitizeDisplayText('  Raju  ', 'Visitor')).toBe('Raju');
  });

  it('returns friendly user names and portal labels', () => {
    expect(getDisplayUserName({ name: 'Raju', roleLabel: 'Visitor' })).toBe('Raju');
    expect(getDisplayUserName({ name: 'usr-vis-1234', roleLabel: 'Visitor' })).toBe('Visitor');
    expect(getDisplayUserName(null)).toBe('Visitor');
    expect(getDisplayPortalLabel('Visitor')).toBe('Visitor Portal');
    expect(getDisplayPortalLabel('Host / Faculty')).toBe('Host / Faculty Portal');
  });

  it('uses first and last initials without exposing internal identifiers', () => {
    expect(getUserInitials('  anita   devi  rao  ')).toBe('AR');
    expect(getUserInitials('anita')).toBe('AN');
    expect(getUserInitials('usr-vis-1234')).toBe('V');
    expect(getUserInitials(null)).toBe('V');
  });

  it('preserves existing portal labels and replaces missing roles', () => {
    expect(getDisplayPortalLabel('  Host Portal  ')).toBe('Host Portal');
    expect(getDisplayPortalLabel(undefined)).toBe('Visitor Portal');
  });

  it('formats event type enums into readable labels', () => {
    expect(formatEventTypeLabel('VISIT_CREATED')).toBe('Visit Created');
    expect(formatEventTypeLabel('VISIT_APPROVED')).toBe('Visit Approved');
  });
});
