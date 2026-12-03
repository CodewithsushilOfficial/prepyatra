'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminPackagesPage() {
  return (
    <AdminModulePage
      title="Package Wise DSA"
      description="Manage compensation package tiers and associated preparation tracks."
      moduleName="packages"
      columns={[
        { key: 'name', label: 'Package Tier', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'currency', label: 'Currency' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Package Name', required: true, placeholder: 'e.g. 10-20 LPA' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. 10-20-lpa' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}
