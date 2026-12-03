'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentCompanyWiseDsaPage() {
  return (
    <StudentModulePage
      title="Company Wise DSA"
      description="Prepare for top tech companies with curated interview questions."
      moduleName="companies"
      renderItem={(c) => (
        <div key={c.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-base text-[var(--ink)]">{c.name}</h2>
          {c.category && <span className="text-[11px] text-[var(--pri-t)] font-semibold">{c.category}</span>}
          {c.description && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-2">{c.description}</p>}
        </div>
      )}
    />
  );
}
