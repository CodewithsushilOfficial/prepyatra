'use client';

import StudentModulePage from '@/components/student/StudentModulePage';

export default function StudentPackageWiseDsaPage() {
  return (
    <StudentModulePage
      title="Package Wise DSA"
      description="Target preparation tracks organized by compensation tiers."
      moduleName="packages"
      renderItem={(pkg) => (
        <div key={pkg.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <h2 className="font-bold text-base text-[var(--ink)]">{pkg.name}</h2>
          {pkg.description && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-2">{pkg.description}</p>}
        </div>
      )}
    />
  );
}
