'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminInterviewQuestionsPage() {
  return (
    <AdminModulePage
      title="Interview Questions"
      description="Manage technical interview Q&A bank."
      moduleName="interview-questions"
      columns={[
        { key: 'question', label: 'Question', render: (r) => <span className="font-semibold">{r.question}</span> },
        { key: 'difficulty', label: 'Difficulty' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'question', label: 'Question', required: true },
        { name: 'answer', label: 'Answer', type: 'textarea', required: true },
        { name: 'difficulty', label: 'Difficulty', placeholder: 'EASY / MEDIUM / HARD' },
      ]}
    />
  );
}
