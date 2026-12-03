'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminCategoriesPage() {
  return (
    <AdminModulePage
      title="Content Categories"
      description="Manage top-level content categories such as DSA Sheets, SQL, and System Design."
      apiUrl="/api/admin/categories"
      columns={[
        { key: 'name', label: 'Category Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
        { key: 'createdAt', label: 'Created', render: (r) => new Date(r.createdAt).toLocaleDateString() },
      ]}
      fields={[
        { name: 'name', label: 'Category Name', required: true, placeholder: 'e.g. DSA Sheets' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. dsa-sheets' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}
