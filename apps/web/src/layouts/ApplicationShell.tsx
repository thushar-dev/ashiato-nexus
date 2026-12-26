// Used by AdminAlertsPage.tsx, AdminApprovalsPage.tsx, AdminAssetsPage.tsx and other modules.
import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  ChevronRight,
  Command,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useAuth, DEMO_USERS, ROLE_HOME_ROUTE } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { ROLE_NAVIGATION } from '@/data/navigation';
import { BRAND } from '@/config/brand';
import { BrandMark } from '@/components/brand/BrandMark';
import { MOTION_DURATIONS, MOTION_EASE, NAV_SPRING } from '@/lib/motion';
import type { UserRole } from '@/types/gatesync';
import { cn } from '@/lib/utils';
import { PortalIcon } from '@/components/ui/PortalIcons';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { getDisplayPortalLabel, getDisplayUserName } from '@/lib/displayPolicy';

const ROLE_OPTIONS: { role: UserRole; label: string }[] = [
  { role: 'visitor', label: 'Visitor' },
  { role: 'host', label: 'Host / Faculty' },
  { role: 'security', label: 'Security Officer' },
  { role: 'lab', label: 'Lab Manager' },
  { role: 'admin', label: 'Administrator' },
];

const ROLE_PROMPTS: Record<UserRole, string> = {
  visitor: 'Track NextStep milestones or register a visit...',
  host: 'Review pending approvals or active guests...',
  security: 'Scan QR / NFC passes or check perimeter...',
  lab: 'Inspect equipment custody or return queue...',
  admin: 'Search campus operations, alerts, or AI copilot...',
};

export function ApplicationShell({ children }: { children: React.ReactNode }) {
  const { user, signInAsRole, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const activeRole: UserRole = useMemo(() => {
    if (location.pathname.startsWith('/host')) return 'host';
    if (location.pathname.startsWith('/security')) return 'security';
    if (location.pathname.startsWith('/lab')) return 'lab';
    if (location.pathname.startsWith('/admin')) return 'admin';
    if (location.pathname.startsWith('/visitor')) return 'visitor';
    return 'visitor';
  }, [location.pathname]);

  const activeUser = activeRole === 'visitor' && user?.role === 'visitor' ? user : DEMO_USERS[activeRole];
  const navGroups = ROLE_NAVIGATION[activeRole];
  const allNavItems = useMemo(() => navGroups.flatMap((g) => g.items), [navGroups]);
  const dockItems = useMemo(() => allNavItems.slice(0, 6), [allNavItems]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const breadcrumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    return parts.map((segment, idx) => ({
      label: segment.replace(/-/g, ' '),
      to: '/' + parts.slice(0, idx + 1).join('/'),
      isLast: idx === parts.length - 1,
    }));
  }, [location.pathname]);

  const handleRoleSwitch = (nextRole: UserRole) => {
    signInAsRole(nextRole);
    navigate(ROLE_HOME_ROUTE[nextRole]);
  };

  return (
    <div className="min-h-screen ashiato-glass-canvas text-[var(--text-primary)] pb-[calc(6.5rem+env(safe-area-inset-bottom))] lg:pb-10">
      <div className="mx-auto w-[min(calc(100%-24px),1380px)] lg:w-[min(calc(100%-100px),1380px)] pt-3 lg:pt-6">
        {/* Top Floating Glass Pill */}
        <header className="ashiato-glass-pill rounded-[21px] lg:rounded-full px-3 py-2 lg:px-3.5 lg:py-1.5 grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_minmax(240px,420px)_minmax(0,1fr)] items-center gap-2 lg:gap-3">
          <div className="flex items-center gap-2.5 min-w-0 pl-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--gd-inner)] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link to="/" className="flex items-center gap-2.5 min-w-0" aria-label="ASHIATO home">
              <BrandMark compact />
              <div className="hidden sm:block min-w-0">
                <span className="block text-xs font-extrabold tracking-[0.17em] leading-none text-[var(--text-primary)]">
                  {BRAND.name}
                </span>
                <span className="block mt-0.5 text-[10px] font-semibold text-[var(--text-muted)] truncate">
                  {getDisplayPortalLabel(activeUser.roleLabel)}
                </span>
              </div>
            </Link>
          </div>

          {/* Center Orb Search Pill */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command search"
            className="col-span-2 lg:col-span-1 order-3 lg:order-2 flex items-center gap-2.5 min-h-[41px] rounded-full border border-[var(--border-subtle)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] px-2.5 pr-3.5 text-left transition-colors cursor-pointer"
          >
            <span className="ashiato-orb h-6 w-6 shrink-0 rounded-full" aria-hidden="true" />
            <span className="truncate text-xs font-bold text-[var(--text-primary)]">
              {ROLE_PROMPTS[activeRole]}
            </span>
            <span className="ml-auto flex items-center gap-1.5 text-[var(--text-muted)] shrink-0">
              <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-[var(--gd-raised)] px-2 py-0.5 font-mono text-[10px]">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
              <Search className="h-3.5 w-3.5" />
            </span>
          </button>

          {/* Right Actions */}
          <div className="order-2 lg:order-3 flex items-center justify-end gap-1.5">
            <label className="sr-only" htmlFor="demo-role-select">
              Demo Role Switcher
            </label>
            <select
              id="demo-role-select"
              value={activeRole}
              onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
              className="h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] px-3 text-xs font-bold text-[var(--text-primary)] focus:outline-none cursor-pointer max-w-[140px] sm:max-w-none"
              title="Switch demo workspace role"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.role} value={opt.role} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="h-10 w-10 inline-grid place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--gd-inner)] hover:bg-[var(--gd-raised)] text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to={activeRole === 'host' ? '/host/notifications' : '/admin/alerts'}
              aria-label="View notifications and alerts"
              className="relative h-10 w-10 inline-grid place-items-center rounded-full border border-[var(--border-subtle)] bg-[var(--gd-raised)] hover:bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors"
            >
              <Bell className="h-4 w-4" />
              <span
                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--danger)] ring-2 ring-[var(--bg-surface)]"
                aria-hidden="true"
              />
            </Link>
          </div>
        </header>

        {/* Main Glass Stage + Floating Side Dock */}
        <div className="relative mt-3">
          {/* Desktop Floating Side Dock */}
          <nav
            aria-label="Workspace shortcuts"
            className="hidden lg:flex flex-col gap-1 ashiato-glass-pill rounded-full p-1.5 absolute -left-6 top-20 z-20"
          >
            {dockItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROLE_HOME_ROUTE[activeRole]}
                aria-label={item.label}
                className={({ isActive }) =>
                  cn(
                    'group relative h-10 w-10 inline-grid place-items-center rounded-full transition-colors',
                    isActive
                      ? 'bg-[var(--gd-pick)] text-[var(--gd-pick-ink)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--gd-inner)] hover:text-[var(--text-primary)]',
                  )
                }
              >
                <PortalIcon name={item.icon} className="h-4 w-4" />
                <span className="pointer-events-none hidden group-hover:inline-flex group-focus-visible:inline-flex items-center whitespace-nowrap absolute left-[calc(100%+10px)] rounded-lg border border-[var(--gd-rim)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)] shadow-md z-30">
                  {item.label}
                </span>
              </NavLink>
            ))}
          </nav>

          {/* Frosted Glass Stage */}
          <main className="ashiato-glass-stage rounded-[24px] lg:rounded-[34px] overflow-hidden">
            <div className="px-4 py-4 sm:px-7 sm:py-6 lg:px-11 lg:py-8">
              {/* Stage Sub-Header: Breadcrumbs + Portal Route Pills */}
              <div className="flex flex-col gap-3 pb-5 mb-5 border-b border-[var(--border-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
                    <Link to="/" className="hover:text-[var(--text-primary)] font-bold tracking-wider">
                      {BRAND.name}
                    </Link>
                    {breadcrumbs.map((bc) => (
                      <React.Fragment key={bc.to}>
                        <ChevronRight className="h-3 w-3 shrink-0" />
                        {bc.isLast ? (
                          <span className="capitalize text-[var(--text-primary)] font-bold truncate">
                            {bc.label}
                          </span>
                        ) : (
                          <Link to={bc.to} className="capitalize hover:text-[var(--text-primary)] truncate">
                            {bc.label}
                          </Link>
                        )}
                      </React.Fragment>
                    ))}
                  </nav>

                  <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--text-primary)]">{getDisplayUserName(activeUser)}</span>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        navigate('/login');
                      }}
                      className="inline-flex items-center gap-1 font-semibold hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <LogOut className="h-3 w-3" />
                      Switch Portal
                    </button>
                  </div>
                </div>

                {/* Portal Route Pills */}
                <div className="flex flex-wrap items-center gap-1.5" role="navigation" aria-label="Portal pages">
                  {allNavItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === ROLE_HOME_ROUTE[activeRole]}
                      className={({ isActive }) =>
                        cn(
                          'relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap',
                          isActive
                            ? 'text-[var(--gd-primary-ink)]'
                            : 'bg-[var(--gd-inner)] text-[var(--text-secondary)] hover:bg-[var(--gd-raised)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <motion.span
                              layoutId="active-nav-indicator"
                              transition={NAV_SPRING}
                              className="absolute inset-0 rounded-full bg-[var(--gd-primary)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            <PortalIcon name={item.icon} className="h-3.5 w-3.5" />
                            <span>{item.label}</span>
                            {item.badge && (
                              <span
                                className={cn(
                                  'rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none',
                                  isActive
                                    ? 'bg-white/20 text-[var(--gd-primary-ink)]'
                                    : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]',
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                          </span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>

              {/* Routed View Content */}
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATIONS.panel, ease: MOTION_EASE }}
              >
                {children}
              </motion.div>
            </div>
          </main>
        </div>

        {/* Footer Pill */}
        <footer className="mt-4 flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--text-secondary)]">
          <span className="rounded-full bg-[var(--gd-raised)] border border-[var(--gd-rim)] px-3 py-1">
            {BRAND.name} · {activeUser.department}
          </span>
          <Link
            to="/help"
            className="rounded-full bg-[var(--gd-raised)] border border-[var(--gd-rim)] px-3 py-1 hover:underline"
          >
            Help &amp; Accessibility
          </Link>
        </footer>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[var(--bg-surface)] text-[var(--text-primary)] border-r border-[var(--gd-rim)] shadow-2xl"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            >
              <div className="flex h-16 items-center justify-between px-4 border-b border-[var(--border-subtle)]">
                <BrandMark />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--gd-inner)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                {navGroups.map((group) => (
                  <div key={group.title}>
                    <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {group.title}
                    </p>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end={item.to === ROLE_HOME_ROUTE[activeRole]}
                            className={({ isActive }) =>
                              cn(
                                'flex items-center justify-between rounded-full px-3.5 py-2 text-xs font-bold',
                                isActive
                                  ? 'bg-[var(--gd-primary)] text-[var(--gd-primary-ink)]'
                                  : 'text-[var(--text-secondary)] hover:bg-[var(--gd-inner)]',
                              )
                            }
                          >
                            <span className="flex items-center gap-2.5">
                              <PortalIcon name={item.icon} className="h-4 w-4" />
                              <span>{item.label}</span>
                            </span>
                            {item.badge && (
                              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-primary)]">
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Bottom Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-30 flex lg:hidden items-center justify-between ashiato-glass-pill rounded-full p-1"
      >
        {navGroups[0]?.items.slice(0, 4).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === ROLE_HOME_ROUTE[activeRole]}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] font-bold min-w-[60px]',
                isActive
                  ? 'bg-[var(--gd-pick)] text-[var(--gd-pick-ink)] shadow-sm'
                  : 'text-[var(--text-secondary)]',
              )
            }
          >
            <PortalIcon name={item.icon} className="h-4 w-4" />
            <span className="truncate max-w-[70px]">
              {item.label.startsWith('AI ') ? item.label.split(' ')[1] : item.label.split(' ')[0]}
            </span>
          </NavLink>
        ))}
      </nav>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
