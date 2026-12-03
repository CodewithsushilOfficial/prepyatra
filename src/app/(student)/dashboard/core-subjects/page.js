'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentCoreSubjectsPage() {
  return (
    <StudentModulePage
      title="Core Subjects"
      description="DBMS, Operating Systems, Computer Networks, OOP, and COA."
      moduleName="subjects"
      renderItem={(sub) => (
        <div key={sub.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-base text-[var(--ink)]">{sub.name}</h2>
          {sub.description && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-2">{sub.description}</p>}
        </div>
      )}
    />
  );
}
