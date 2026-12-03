'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentNotesPage() {
  return (
    <StudentModulePage
      title="Cool Notes"
      description="Quick-revision notes and cheat sheets."
      moduleName="notes"
      renderItem={(n) => (
        <div key={n.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-sm text-[var(--ink)]">{n.title}</h2>
          {n.content && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-3">{n.content}</p>}
        </div>
      )}
    />
  );
}
