'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentRoleWisePage() {
  return (
    <StudentModulePage
      title="Role Wise Preparation"
      description="Roadmaps and resources tailored to specific engineering roles."
      moduleName="roles"
      renderItem={(r) => (
        <div key={r.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-base text-[var(--ink)]">{r.name}</h2>
          {r.description && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-3">{r.description}</p>}
        </div>
      )}
    />
  );
}
