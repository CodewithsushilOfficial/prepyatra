'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminSubjectsPage() {
  return (
    <AdminModulePage
      title="Core Subjects"
      description="Manage CS core subjects (DBMS, OS, CN, OOPS, COA, Software Engineering)."
      moduleName="subjects"
      columns={[
        { key: 'name', label: 'Subject Name', render: (r) => <span className="font-semibold">{r.name}</span> },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Subject Name', required: true, placeholder: 'e.g. Operating Systems' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. operating-systems' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
    />
  );
}
