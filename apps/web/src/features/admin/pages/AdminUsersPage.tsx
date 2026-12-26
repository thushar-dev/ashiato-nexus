// Web route: /admin/users
import { ApplicationShell } from '@/layouts/ApplicationShell';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DEMO_USERS } from '@/contexts/AuthContext';
import type { DemoUser } from '@/types/gatesync';

export function AdminUsersPage() {
  const users = Object.values(DEMO_USERS);
  const columns: Column<DemoUser>[] = [
    { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'email', header: 'Email', render: (r) => r.email },
    { key: 'dept', header: 'Department', render: (r) => r.department },
    { key: 'role', header: 'Role', render: (r) => <StatusBadge label={r.roleLabel} tone="info" /> },
  ];

  return (
    <ApplicationShell>
      <PageHeader
        title="User &amp; Role Management"
        description="Role assignments and scoped permissions across the five ASHIATO workspaces."
      />
      <DataTable columns={columns} data={users} rowKey={(r) => r.id} />
    </ApplicationShell>
  );
}
