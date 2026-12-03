'use client';

import StudentModulePage from '@/components/student/StudentModulePage';
import { ExternalLink } from 'lucide-react';

export default function StudentResumeTemplatesPage() {
  return (
    <StudentModulePage
      title="Resume Templates"
      description="ATS-friendly resume templates."
      moduleName="resume-templates"
      renderItem={(r) => (
        <div key={r.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-sm text-[var(--ink)]">{r.name}</h2>
            {r.description && <p className="text-xs text-[var(--mute)] mt-2 line-clamp-2">{r.description}</p>}
          </div>
          {r.externalUrl && (
            <a href={r.externalUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pri-t)]">
              Open Template <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}
    />
  );
}
