'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function DuplicateQuestionsPage() {
  return (
    <AdminModulePage
      title="Duplicate Questions"
      description="Review and resolve potential duplicate questions across sheets."
      apiUrl="/api/admin/questions"
      canCreate={false}
      columns={[
        { key: 'title', label: 'Question Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'difficulty', label: 'Difficulty' },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
