'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminChaptersPage() {
  return (
    <AdminModulePage
      title="Subject Chapters"
      description="Manage chapters inside core CS subjects."
      moduleName="chapters"
      canCreate={false}
      columns={[
        { key: 'title', label: 'Chapter Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'displayOrder', label: 'Order' },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
