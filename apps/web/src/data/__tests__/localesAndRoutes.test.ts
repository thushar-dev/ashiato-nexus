// Regression checks for locale and route data.
import { describe, expect, it } from 'vitest';
import { TRANSLATIONS } from '@/contexts/LocaleContext';
import { ALL_COMMAND_ROUTES, ROLE_NAVIGATION } from '@/data/navigation';

describe('GATESYNC localization & route integrity', () => {
  it('provides complete English, Kannada, and Hindi translation keys', () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    expect(Object.keys(TRANSLATIONS.kn).sort()).toEqual(enKeys);
    expect(Object.keys(TRANSLATIONS.hi).sort()).toEqual(enKeys);
  });

  it('requires nonblank translations for each locale', () => {
    for (const [locale, strings] of Object.entries(TRANSLATIONS)) {
      for (const [key, value] of Object.entries(strings)) {
        expect(value.trim(), locale + '.' + key).not.toBe('');
      }
    }
  });

  it('provides a searchable title and portal for every command', () => {
    for (const { path, title, portal } of ALL_COMMAND_ROUTES) {
      expect(title.trim(), path).not.toBe('');
      expect(portal.trim(), path).not.toBe('');
    }
  });

  it('registers all 48+ unique routes in the command palette and role nav', () => {
    const paths = ALL_COMMAND_ROUTES.map((r) => r.path);
    for (const path of paths) expect(path).toMatch(/^\//);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.length).toBeGreaterThanOrEqual(48);
    expect(ROLE_NAVIGATION.visitor.length).toBeGreaterThan(0);
    expect(ROLE_NAVIGATION.host.length).toBeGreaterThan(0);
    expect(ROLE_NAVIGATION.security.length).toBeGreaterThan(0);
    expect(ROLE_NAVIGATION.lab.length).toBeGreaterThan(0);
    expect(ROLE_NAVIGATION.admin.length).toBeGreaterThan(0);
  });
});
