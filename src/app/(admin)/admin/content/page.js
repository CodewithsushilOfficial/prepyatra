'use client';

import Link from 'next/link';
import { FolderTree, FileSpreadsheet, Building2, GitBranch, Package, Network } from 'lucide-react';

const CONTENT_SECTIONS = [
  { title: 'Content Categories', desc: 'Manage top-level content categories.', href: '/admin/categories', icon: FolderTree },
  { title: 'DSA, SQL & System Design Sheets', desc: 'Create and publish structured sheets.', href: '/admin/sheets', icon: FileSpreadsheet },
  { title: 'Company Wise DSA', desc: 'Manage company-specific preparation tracks.', href: '/admin/companies', icon: Building2 },
  { title: '20 DSA Patterns', desc: 'Organize questions by problem-solving patterns.', href: '/admin/patterns', icon: GitBranch },
  { title: 'Package Wise DSA', desc: 'Manage package-tier preparation tracks.', href: '/admin/packages', icon: Package },
  { title: 'Content Hierarchy', desc: 'Inspect and manage sections, topics, and subtopics.', href: '/admin/hierarchy', icon: Network },
];

export default function AdminAllContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">All Content</h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          Centralized hub for all PrepYatra learning modules and content structures.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CONTENT_SECTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5 hover:border-[#22C55E]/60 transition-colors"
            >
              <Icon className="h-5 w-5 text-[#22C55E] mb-3" />
              <h2 className="text-base font-bold text-white">{item.title}</h2>
              <p className="text-xs text-[#A1A1AA] mt-1">{item.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
