'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminUserRolesPage() {
  return (
    <AdminModulePage
      title="User Roles"
      description="View and manage user roles across Students, Content Managers, Admins, and Super Admins."
      apiUrl="/api/admin/users"
      canCreate={false}
      canDelete={false}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'email', label: 'Email' },
        {
          key: 'role',
          label: 'Role',
          render: (r) => (
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#22C55E]/15 text-[#22C55E]">
              {r.role}
            </span>
          ),
        },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
