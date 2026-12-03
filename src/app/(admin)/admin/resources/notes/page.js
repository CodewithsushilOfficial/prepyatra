'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminNotesPage() {
  return (
    <AdminModulePage
      title="Cool Notes"
      description="Manage quick-revision notes and cheat sheets."
      moduleName="notes"
      columns={[
        { key: 'title', label: 'Note Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'title', label: 'Note Title', required: true },
        { name: 'content', label: 'Content', type: 'textarea', required: true },
        { name: 'category', label: 'Category', placeholder: 'e.g. DSA / DBMS' },
      ]}
    />
  );
}
