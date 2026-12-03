'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminFeaturedContentPage() {
  return (
    <AdminModulePage
      title="Featured Sheets & Content"
      description="Manage featured sheets displayed on the public homepage."
      apiUrl="/api/admin/sheets"
      canCreate={false}
      canDelete={false}
      columns={[
        { key: 'title', label: 'Sheet Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
        { key: 'isFeatured', label: 'Featured', render: (r) => (r.isFeatured ? 'Yes' : 'No') },
      ]}
    />
  );
}
