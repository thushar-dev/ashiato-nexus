// Used by StatusBadge.tsx, AuthContext.tsx, navigation.ts and other modules.
export type UserRole = 'visitor' | 'host' | 'security' | 'lab' | 'admin';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  department: string;
  badgeCode: string;
}

export interface NavItem {
  label: string;
  to: string;
  icon: string;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export type StatusTone =
  | 'valid'
  | 'approved'
  | 'pending'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'info';

export interface PreviewVisit {
  id: string;
  visitorName: string;
  organization: string;
  hostName: string;
  hostDepartment: string;
  purpose: string;
  scheduledWindow: string;
  zone: string;
  status: 'Pending' | 'Approved' | 'Checked In' | 'Action Required' | 'Completed' | 'Expired' | 'Revoked';
  passToken: string;
  checklistRequired: boolean;
  checklistCompleted: boolean;
  assignedAsset?: string;
}

export interface PreviewAsset {
  id: string;
  name: string;
  category: string;
  lab: string;
  custodian: string;
  availability: 'Available' | 'Checked Out' | 'Maintenance' | 'Overdue';
  condition: 'Good' | 'Fair' | 'Damaged';
  lastInspected: string;
  qrCode: string;
}

export interface PreviewAlert {
  id: string;
  title: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  timestamp: string;
  zone: string;
  status: 'Open' | 'Investigating' | 'Resolved';
  explanation: string;
}
