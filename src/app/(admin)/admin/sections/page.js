'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminSectionsPage() {
  return (
    <AdminModulePage
      title="Sections"
      description="Manage sheet sections across all learning modules."
      apiUrl="/api/admin/sections"
      canCreate={false}
      columns={[
        { key: 'title', label: 'Section Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'displayOrder', label: 'Order' },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
