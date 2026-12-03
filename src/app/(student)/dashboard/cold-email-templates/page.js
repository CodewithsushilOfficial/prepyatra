'use client';

import StudentModulePage from '@/components/student/StudentModulePage';
import { Copy } from 'lucide-react';

export default function StudentColdEmailTemplatesPage() {
  return (
    <StudentModulePage
      title="Cold Email Templates"
      description="Proven referral and outreach templates."
      moduleName="email-templates"
      renderItem={(t) => (
        <div key={t.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-sm text-[var(--ink)]">{t.name}</h2>
            <p className="text-xs text-[var(--pri-t)] mt-1">{t.subject}</p>
            <p className="text-xs text-[var(--mute)] mt-2 line-clamp-3">{t.body}</p>
          </div>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(`Subject: ${t.subject}\n\n${t.body}`)}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pri-t)] hover:underline"
          >
            <Copy className="h-3.5 w-3.5" /> Copy Template
          </button>
        </div>
      )}
    />
  );
}
