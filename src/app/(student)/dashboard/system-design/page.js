'use client';

import Link from 'next/link';
import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentSystemDesignPage() {
  return (
    <StudentModulePage
      title="System Design Sheet"
      description="Master HLD, LLD, scalability, and distributed architecture."
      apiUrl="/api/sheets?category=system-design"
      renderItem={(s) => (
        <Link key={s.id} href={`/dashboard/dsa-sheets/${s.slug}`} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5 hover:border-[var(--pri)]">
          <h2 className="font-bold text-base text-[var(--ink)]">{s.title}</h2>
          <p className="text-xs text-[var(--mute)] mt-1">{s._count?.questions ?? 0} Problems</p>
        </Link>
      )}
    />
  );
}
