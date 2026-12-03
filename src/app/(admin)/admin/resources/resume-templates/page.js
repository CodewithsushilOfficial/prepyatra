'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminResumeTemplatesPage() {
  return (
    <AdminModulePage
      title="Resume Templates"
      description="Manage ATS-friendly resume templates."
      moduleName="resume-templates"
      columns={[
        { key: 'name', label: 'Template Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Template Name', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'externalUrl', label: 'Template URL', placeholder: 'https://...' },
        { name: 'category', label: 'Category', placeholder: 'e.g. SDE' },
      ]}
    />
  );
}
