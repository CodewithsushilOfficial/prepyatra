'use client';

import Link from 'next/link';
import { ListTree, BookOpen, FileText, FileSpreadsheet } from 'lucide-react';

export default function AdminHierarchyPage() {
  const levels = [
    { title: 'Sheets', desc: 'Top-level learning sheets (Striver A2Z, SQL, System Design).', href: '/admin/sheets', icon: FileSpreadsheet },
    { title: 'Sections', desc: 'Major modules within a sheet.', href: '/admin/sections', icon: ListTree },
    { title: 'Topics', desc: 'Topics inside each section.', href: '/admin/topics', icon: BookOpen },
    { title: 'Subtopics', desc: 'Granular subtopics containing questions.', href: '/admin/subtopics', icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Content Hierarchy</h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          Navigate and manage the Sheet → Section → Topic → Subtopic hierarchy.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {levels.map((lvl) => {
          const Icon = lvl.icon;
          return (
            <Link
              key={lvl.href}
              href={lvl.href}
              className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5 hover:border-[#22C55E]/60 transition-colors"
            >
              <Icon className="h-5 w-5 text-[#22C55E] mb-3" />
              <h2 className="text-base font-bold text-white">{lvl.title}</h2>
              <p className="text-xs text-[#A1A1AA] mt-1">{lvl.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
