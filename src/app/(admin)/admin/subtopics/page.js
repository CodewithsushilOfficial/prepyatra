'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminSubtopicsPage() {
  return (
    <AdminModulePage
      title="Subtopics"
      description="Manage subtopics within topics."
      apiUrl="/api/admin/subtopics"
      canCreate={false}
      columns={[
        { key: 'title', label: 'Subtopic Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'displayOrder', label: 'Order' },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
