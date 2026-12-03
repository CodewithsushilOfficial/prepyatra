'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminEmailTemplatesPage() {
  return (
    <AdminModulePage
      title="Cold Email Templates"
      description="Manage referral and cold outreach email templates."
      moduleName="email-templates"
      columns={[
        { key: 'name', label: 'Template Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'subject', label: 'Subject' },
        { key: 'category', label: 'Category' },
      ]}
      fields={[
        { name: 'name', label: 'Template Name', required: true },
        { name: 'subject', label: 'Email Subject', required: true },
        { name: 'body', label: 'Email Body', type: 'textarea', required: true },
        { name: 'category', label: 'Category', placeholder: 'e.g. Referral' },
      ]}
    />
  );
}
