// Used by HelpPage.tsx, LandingPage.tsx, LoginPage.tsx and other modules.
import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/Button';
import { BrandMark } from '@/components/brand/BrandMark';
import { BRAND } from '@/config/brand';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link to="/" aria-label="ASHIATO home">
            <BrandMark />
          </Link>

          <nav aria-label="Public navigation" className="flex items-center gap-3 sm:gap-6">
            <Link
              to="/visitor/register"
              className="hidden md:inline-block text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Register Visit
            </Link>
            <Link
              to="/help"
              className="hidden sm:inline-block text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Help
            </Link>
            <Link
              to="/privacy"
              className="hidden sm:inline-block text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Privacy
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link to="/login">
              <Button size="sm">Sign In</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-8">
        <div className="mx-auto flex max-w-[1360px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6 lg:px-10 text-xs text-[var(--text-muted)]">
          <div className="space-y-1">
            <p className="font-semibold tracking-wider text-[var(--text-primary)]">
              {BRAND.name} · {BRAND.tagline}
            </p>
            <p>{BRAND.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/visitor/register" className="hover:text-[var(--text-primary)]">
              Visitor Registration
            </Link>
            <Link to="/help" className="hover:text-[var(--text-primary)]">
              Help &amp; Accessibility
            </Link>
            <Link to="/privacy" className="hover:text-[var(--text-primary)]">
              Privacy Notice
            </Link>
            <Link to="/login" className="hover:text-[var(--text-primary)]">
              Portal Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
