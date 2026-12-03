'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentPatternsPage() {
  return (
    <StudentModulePage
      title="20 DSA Patterns"
      description="Master recurring problem-solving patterns for coding interviews."
      moduleName="patterns"
      renderItem={(p) => (
        <div key={p.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-base text-[var(--ink)]">{p.name}</h2>
          {p.description && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-2">{p.description}</p>}
        </div>
      )}
    />
  );
}
