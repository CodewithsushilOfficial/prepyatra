'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminStudentActivityPage() {
  return (
    <AdminModulePage
      title="Student Activity"
      description="Monitor student registrations, account statuses, and recent activity."
      apiUrl="/api/admin/users"
      canCreate={false}
      canDelete={false}
      columns={[
        { key: 'name', label: 'Student', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Account Status' },
        { key: 'createdAt', label: 'Joined', render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
    />
  );
}
