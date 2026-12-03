'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminRolesResourcePage() {
  return (
    <AdminModulePage
      title="Role Wise Resources"
      description="Manage target engineering roles, skills, and roadmaps."
      moduleName="roles"
      columns={[
        { key: 'name', label: 'Role Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Role Name', required: true, placeholder: 'e.g. Backend Engineer' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. backend-engineer' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}
