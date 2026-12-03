'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminHrQuestionsPage() {
  return (
    <AdminModulePage
      title="HR Questions"
      description="Manage HR and behavioral interview questions."
      moduleName="hr-questions"
      columns={[
        { key: 'question', label: 'Question', render: (r) => <span className="font-semibold">{r.question}</span> },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'question', label: 'Question', required: true },
        { name: 'suggestedAnswer', label: 'Suggested Answer', type: 'textarea' },
        { name: 'category', label: 'Category', placeholder: 'e.g. Behavioral' },
      ]}
    />
  );
}
