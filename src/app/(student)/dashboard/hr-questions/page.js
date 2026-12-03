'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentHrQuestionsPage() {
  return (
    <StudentModulePage
      title="HR Questions"
      description="Behavioral and HR interview questions with suggested answers."
      moduleName="hr-questions"
      renderItem={(q) => (
        <div key={q.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-sm text-[var(--ink)]">{q.question}</h2>
          {q.suggestedAnswer && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-3">{q.suggestedAnswer}</p>}
        </div>
      )}
    />
  );
}
