'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminCompaniesPage() {
  return (
    <AdminModulePage
      title="Company Wise DSA"
      description="Manage companies and associate interview questions."
      moduleName="companies"
      columns={[
        { key: 'name', label: 'Company Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Company Name', required: true, placeholder: 'e.g. Google' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. google' },
        { name: 'category', label: 'Category', placeholder: 'e.g. FAANG / Product' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}
