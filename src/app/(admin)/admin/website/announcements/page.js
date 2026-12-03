'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminAnnouncementsPage() {
  return (
    <AdminModulePage
      title="Announcements"
      description="Create and manage platform-wide announcements."
      moduleName="announcements"
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Created', render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      fields={[
        { name: 'title', label: 'Announcement Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
      ]}
    />
  );
}
