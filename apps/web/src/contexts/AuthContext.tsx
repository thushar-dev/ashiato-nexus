// Used by App.tsx, AdminUsersPage.tsx, LandingPage.tsx and other modules.
/* eslint-disable react-refresh/only-export-components */
import { useQueryClient } from '@tanstack/react-query';
import { useVisitorSession, visitorUser, setVisitorSession } from '@/lib/visitorSession';
import React, { createContext, useContext, useEffect, useState } from 'react';
import type { DemoUser, UserRole } from '@/types/gatesync';

export const DEMO_USERS: Record<UserRole, DemoUser> = {
  visitor: {
    id: '',
    name: 'Visitor',
    email: '',
    role: 'visitor',
    roleLabel: 'Visitor',
    department: '',
    badgeCode: '',
  },
  host: {
    id: 'usr-hst-01',
    name: 'Dr. Vikram Kulkarni',
    email: 'v.kulkarni@campus.edu',
    role: 'host',
    roleLabel: 'Host / Faculty',
    department: 'Robotics & Autonomous Systems',
    badgeCode: 'FAC-108',
  },
  security: {
    id: 'usr-sec-01',
    name: 'Raghavendra Nair',
    email: 'r.nair@security.campus.edu',
    role: 'security',
    roleLabel: 'Security Officer',
    department: 'Main Gate & Perimeter Control',
    badgeCode: 'SEC-042',
  },
  lab: {
    id: 'usr-lab-01',
    name: 'Meera Deshmukh',
    email: 'm.deshmukh@labs.campus.edu',
    role: 'lab',
    roleLabel: 'Lab Manager',
    department: 'Embedded Systems & Mechatronics Lab',
    badgeCode: 'LAB-214',
  },
  admin: {
    id: 'usr-adm-01',
    name: 'Siddharth Menon',
    email: 's.menon@ops.campus.edu',
    role: 'admin',
    roleLabel: 'Administrator',
    department: 'Campus Operations Command',
    badgeCode: 'ADM-001',
  },
};

export const ROLE_HOME_ROUTE: Record<UserRole, string> = {
  visitor: '/visitor',
  host: '/host',
  security: '/security',
  lab: '/lab',
  admin: '/admin',
};

interface AuthContextValue {
  user: DemoUser | null;
  isAuthenticated: boolean;
  signInAsRole: (role: UserRole) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_KEY = 'gatesync-demo-role';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const session = useVisitorSession();
  const qc = useQueryClient();
  const [role, setRole] = useState<UserRole | null>(() => {
    if (typeof window === 'undefined') return 'visitor';
    const stored = window.localStorage.getItem(STORAGE_KEY) as UserRole | null;
    if (stored && stored in DEMO_USERS) return stored;
    return 'visitor';
  });

  useEffect(() => {
    if (role) {
      window.localStorage.setItem(STORAGE_KEY, role);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, [role]);

  const signInAsRole = (nextRole: UserRole) => {
    setRole(nextRole);
  };

  const signOut = () => {
    void qc.cancelQueries();
    qc.clear();
    setVisitorSession(null);
    setRole(null);
  };

  const user = role === 'visitor' && session ? visitorUser(session) : role ? DEMO_USERS[role] : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signInAsRole,
        signOut,
      }}
    >
      <React.Fragment key={`${role}:${session?.user.id ?? "unregistered"}`}>{children}</React.Fragment>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
