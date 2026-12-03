'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function ArchivedQuestionsPage() {
  return (
    <AdminModulePage
      title="Archived Questions"
      description="View archived questions and restore them when needed."
      apiUrl="/api/admin/questions?status=ARCHIVED"
      canCreate={false}
      columns={[
        { key: 'title', label: 'Question Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'difficulty', label: 'Difficulty' },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
