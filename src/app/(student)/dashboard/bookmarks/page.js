'use client';

import StudentModulePage from '@/components/student/StudentModulePage';
import { ExternalLink } from 'lucide-react';

export default function StudentBookmarksPage() {
  return (
    <StudentModulePage
      title="Bookmarks"
      description="Your saved questions for quick revision."
      moduleName="bookmarks"
      emptyMessage="You have not bookmarked any questions yet."
      renderItem={(q) => (
        <div key={q.id} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-sm text-[var(--ink)]">{q.title}</h2>
            <span className="text-[11px] text-[var(--pri-t)] font-semibold">{q.difficulty}</span>
          </div>
          {(q.leetcodeUrl || q.gfgUrl) && (
            <a href={q.leetcodeUrl || q.gfgUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pri-t)]">
              Solve <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      )}
    />
  );
}
