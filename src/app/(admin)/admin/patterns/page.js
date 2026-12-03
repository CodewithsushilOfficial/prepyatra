'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminPatternsPage() {
  return (
    <AdminModulePage
      title="20 DSA Patterns"
      description="Manage problem-solving patterns such as Sliding Window, Two Pointers, and DP."
      moduleName="patterns"
      columns={[
        { key: 'name', label: 'Pattern Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'difficulty', label: 'Difficulty' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Pattern Name', required: true, placeholder: 'e.g. Sliding Window' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. sliding-window' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}
