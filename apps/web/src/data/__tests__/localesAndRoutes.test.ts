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

  it('registers at least 48 unique command palette routes', () => {
    const paths = ALL_COMMAND_ROUTES.map((r) => r.path);
    for (const path of paths) expect(path).toMatch(/^\//);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.length).toBeGreaterThanOrEqual(48);
  });

  it.each(['visitor', 'host', 'security', 'lab', 'admin'] as const)('checks the %s navigation groups and links', (role) => {
    const groups = ROLE_NAVIGATION[role];
    expect(groups.length).toBeGreaterThan(0);
    const destinations = new Set<string>();
    for (const group of groups) {
      expect(group.items.length, group.title).toBeGreaterThan(0);
      for (const { label, to } of group.items) {
        expect(label.trim(), to).not.toBe('');
        if (to !== '/help') expect(to, to).toMatch(new RegExp('^/' + role + '(/|$)'));
        expect(destinations.has(to), to).toBe(false);
        destinations.add(to);
      }
    }
  });
});
