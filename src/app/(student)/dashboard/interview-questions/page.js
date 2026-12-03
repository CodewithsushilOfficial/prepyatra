'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentInterviewQuestionsPage() {
  return (
    <StudentModulePage
      title="Interview Questions"
      description="Frequently asked technical interview questions and answers."
      moduleName="interview-questions"
      renderItem={(q) => (
        <div key={q.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-sm text-[var(--ink)]">{q.question}</h2>
          {q.answer && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-3">{q.answer}</p>}
        </div>
      )}
    />
  );
}
