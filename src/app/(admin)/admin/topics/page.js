'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminTopicsPage() {
  return (
    <AdminModulePage
      title="Topics"
      description="Manage topics within sheet sections."
      apiUrl="/api/admin/topics"
      canCreate={false}
      columns={[
        { key: 'title', label: 'Topic Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'displayOrder', label: 'Order' },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
