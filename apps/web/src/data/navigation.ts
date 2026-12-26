// Used by CommandPalette.tsx, localesAndRoutes.test.ts, ApplicationShell.tsx.
import type { NavGroup, UserRole } from '@/types/gatesync';

export const ROLE_NAVIGATION: Record<UserRole, NavGroup[]> = {
  visitor: [
    {
      title: 'My Visit',
      items: [
        { label: 'Visitor Home', to: '/visitor', icon: 'Home' },
        { label: 'New Registration', to: '/visitor/register', icon: 'UserPlus' },
        { label: 'Digital Passport', to: '/visitor/pass', icon: 'QrCode' },
        { label: 'NextStep Journey', to: '/visitor/journey', icon: 'Route', badge: 'Active' },
        { label: 'Safety Checklist', to: '/visitor/checklist', icon: 'ClipboardCheck' },
      ],
    },
    {
      title: 'Records & Support',
      items: [
        { label: 'Campus Events', to: '/visitor/events', icon: 'Calendar' },
        { label: 'Event NextStep', to: '/visitor/nextstep', icon: 'Route' },
        { label: 'Visit History', to: '/visitor/history', icon: 'History' },
        { label: 'Language & Access', to: '/visitor/settings', icon: 'Languages' },
        { label: 'Help & Accessibility', to: '/help', icon: 'HelpCircle' },
      ],
    },
  ],
  host: [
    {
      title: 'Host Operations',
      items: [
        { label: 'Host Dashboard', to: '/host', icon: 'LayoutDashboard' },
        { label: 'Approval Inbox', to: '/host/requests', icon: 'Inbox', badge: '3' },
        { label: 'Appointment Calendar', to: '/host/calendar', icon: 'Calendar' },
        { label: 'Event Management', to: '/host/events', icon: 'Calendar' },
        { label: 'Active Visitors', to: '/host/visitors', icon: 'Users' },
      ],
    },
    {
      title: 'History & Alerts',
      items: [
        { label: 'Visit History', to: '/host/history', icon: 'History' },
        { label: 'Notifications', to: '/host/notifications', icon: 'Bell' },
      ],
    },
  ],
  security: [
    {
      title: 'Gate Control',
      items: [
        { label: 'Security Dashboard', to: '/security', icon: 'ShieldCheck' },
        { label: 'QR / NFC Scanner', to: '/security/scan', icon: 'ScanLine', badge: 'Live' },
        { label: 'Active Visitors', to: '/security/active-visitors', icon: 'Users' },
      ],
    },
    {
      title: 'Compliance & Logs',
      items: [
        { label: 'Incidents & Exceptions', to: '/security/incidents', icon: 'AlertTriangle', badge: '2' },
        { label: 'Scan History', to: '/security/history', icon: 'History' },
      ],
    },
  ],
  lab: [
    {
      title: 'Laboratory & Assets',
      items: [
        { label: 'Lab Overview', to: '/lab', icon: 'FlaskConical' },
        { label: 'Equipment Inventory', to: '/lab/equipment', icon: 'Package' },
        { label: 'Issue Equipment', to: '/lab/checkout', icon: 'ArrowUpRight' },
        { label: 'Return Queue', to: '/lab/returns', icon: 'ArrowDownLeft', badge: '4' },
      ],
    },
    {
      title: 'Health & Compliance',
      items: [
        { label: 'Maintenance Queue', to: '/lab/maintenance', icon: 'Wrench' },
        { label: 'Checklist Templates', to: '/lab/checklists', icon: 'ClipboardList' },
        { label: 'Lab Activity', to: '/lab/activity', icon: 'Activity' },
      ],
    },
  ],
  admin: [
    {
      title: 'Command Center',
      items: [
        { label: 'Executive Overview', to: '/admin', icon: 'LayoutDashboard' },
        { label: 'AI Morning Briefing', to: '/admin/briefing', icon: 'Sparkles' },
        { label: 'Campus Digital Twin', to: '/admin/campus', icon: 'Map' },
        { label: 'AI Compliance Copilot', to: '/admin/copilot', icon: 'Bot' },
      ],
    },
    {
      title: 'Operations Analytics',
      items: [
        { label: 'Visitor Management', to: '/admin/visitors', icon: 'Users' },
      { label: 'Attendee Journey', to: '/admin/attendance', icon: 'MapPin' },
      { label: 'Event Management', to: '/admin/events', icon: 'Calendar' },
        { label: 'Approval Analytics', to: '/admin/approvals', icon: 'CheckCircle2' },
        { label: 'Asset Analytics', to: '/admin/assets', icon: 'Cpu' },
        { label: 'Laboratory Analytics', to: '/admin/labs', icon: 'FlaskConical' },
        { label: 'Alerts & Exceptions', to: '/admin/alerts', icon: 'ShieldAlert', badge: '5' },
      ],
    },
    {
      title: 'Governance',
      items: [
        { label: 'Operational Reports', to: '/admin/reports', icon: 'FileBarChart' },
        { label: 'Policy Simulator', to: '/admin/policies', icon: 'SlidersHorizontal' },
        { label: 'User & Role Management', to: '/admin/users', icon: 'UserCog' },
        { label: 'Audit Logs', to: '/admin/audit', icon: 'ScrollText' },
        { label: 'Settings & Integrations', to: '/admin/settings', icon: 'Settings' },
      ],
    },
  ],
};

export interface CommandRouteItem {
  title: string;
  path: string;
  portal: string;
}

export const ALL_COMMAND_ROUTES: CommandRouteItem[] = [
  { title: 'Landing Page', path: '/', portal: 'Public' },
  { title: 'Sign In & Role Entry', path: '/login', portal: 'Public' },
  { title: 'Help & Accessibility', path: '/help', portal: 'Public' },
  { title: 'Privacy Notice', path: '/privacy', portal: 'Public' },
  { title: 'Visitor Home', path: '/visitor', portal: 'Visitor' },
  { title: 'Visit Registration', path: '/visitor/register', portal: 'Visitor' },
  { title: 'Registration Confirmation', path: '/visitor/confirmation', portal: 'Visitor' },
  { title: 'Digital Passport (QR)', path: '/visitor/pass', portal: 'Visitor' },
  { title: 'NextStep Journey', path: '/visitor/journey', portal: 'Visitor' },
  { title: 'Safety & Lab Checklist', path: '/visitor/checklist', portal: 'Visitor' },
  { title: 'Visitor History', path: '/visitor/history', portal: 'Visitor' },
  { title: 'Language & Accessibility Settings', path: '/visitor/settings', portal: 'Visitor' },
  { title: 'Host Dashboard', path: '/host', portal: 'Host' },
  { title: 'Approval Inbox', path: '/host/requests', portal: 'Host' },
  { title: 'Request Detail (VST-2026-091)', path: '/host/requests/VST-2026-091', portal: 'Host' },
  { title: 'Appointment Calendar', path: '/host/calendar', portal: 'Host' },
  { title: 'Event Management', path: '/host/events', portal: 'Host' },
  { title: 'Host Active Visitors', path: '/host/visitors', portal: 'Host' },
  { title: 'Host Visit History', path: '/host/history', portal: 'Host' },
  { title: 'Host Notifications', path: '/host/notifications', portal: 'Host' },
  { title: 'Security Dashboard', path: '/security', portal: 'Security' },
  { title: 'QR / NFC Scanner', path: '/security/scan', portal: 'Security' },
  { title: 'Pass Verification Result', path: '/security/verify/GS-OPQ-88412', portal: 'Security' },
  { title: 'Security Active Visitors', path: '/security/active-visitors', portal: 'Security' },
  { title: 'Incidents & Exceptions', path: '/security/incidents', portal: 'Security' },
  { title: 'Scan History', path: '/security/history', portal: 'Security' },
  { title: 'Lab Overview', path: '/lab', portal: 'Lab Manager' },
  { title: 'Equipment Inventory', path: '/lab/equipment', portal: 'Lab Manager' },
  { title: 'Asset Health Passport (AST-402)', path: '/lab/equipment/AST-402', portal: 'Lab Manager' },
  { title: 'Issue Equipment', path: '/lab/checkout', portal: 'Lab Manager' },
  { title: 'Return Queue', path: '/lab/returns', portal: 'Lab Manager' },
  { title: 'Condition Inspection (AST-402)', path: '/lab/inspections/AST-402', portal: 'Lab Manager' },
  { title: 'Maintenance Queue', path: '/lab/maintenance', portal: 'Lab Manager' },
  { title: 'Checklist Templates', path: '/lab/checklists', portal: 'Lab Manager' },
  { title: 'Lab Activity', path: '/lab/activity', portal: 'Lab Manager' },
  { title: 'Executive Overview', path: '/admin', portal: 'Administrator' },
  { title: 'AI Morning Briefing', path: '/admin/briefing', portal: 'Administrator' },
  { title: 'Campus Digital Twin', path: '/admin/campus', portal: 'Administrator' },
  { title: 'Visitor Management', path: '/admin/visitors', portal: 'Administrator' },
  { title: 'Attendee Journey', path: '/admin/attendance', portal: 'Administrator' },
  { title: 'Approval Analytics', path: '/admin/approvals', portal: 'Administrator' },
  { title: 'Asset Analytics', path: '/admin/assets', portal: 'Administrator' },
  { title: 'Laboratory Analytics', path: '/admin/labs', portal: 'Administrator' },
  { title: 'Alerts & Exceptions', path: '/admin/alerts', portal: 'Administrator' },
  { title: 'AI Compliance Copilot', path: '/admin/copilot', portal: 'Administrator' },
  { title: 'Operational Reports', path: '/admin/reports', portal: 'Administrator' },
  { title: 'Policy Simulator', path: '/admin/policies', portal: 'Administrator' },
  { title: 'User & Role Management', path: '/admin/users', portal: 'Administrator' },
  { title: 'Audit Logs', path: '/admin/audit', portal: 'Administrator' },
  { title: 'Settings & Integrations', path: '/admin/settings', portal: 'Administrator' },
];
