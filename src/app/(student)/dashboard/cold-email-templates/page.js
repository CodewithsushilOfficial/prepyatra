'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Mail, Search } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

const CATEGORY_ORDER = [
  'Tech Stack Specific',
  'Cloud & DevOps',
  'Data & AI/ML',
  'Mobile Development',
  'Networking & Learning',
  'By Seniority Level',
  'Collaboration',
  'Job Related',
  'By Relationship',
  'Unique Scenarios',
  'Specialized Roles',
];

export default function StudentColdEmailTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/student/modules/email-templates')
      .then((res) => res.json())
      .then((json) => {
        setTemplates(json.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = templates.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
    );

    const map = new Map();
    for (const t of filtered) {
      const cat = t.category || 'General';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(t);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => {
        const ia = CATEGORY_ORDER.indexOf(a);
        const ib = CATEGORY_ORDER.indexOf(b);
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      })
      .map(([name, items]) => ({ name, items }));
  }, [templates, search]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <PageHeader
          title="Cold Email Templates"
          description="Professional email templates for job referrals, networking, and career opportunities"
        />

        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates (e.g., MERN Stack, Referral, Startup...)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-(--line) bg-(--panel) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={8} />
      ) : grouped.length === 0 ? (
        <EmptyState
          icon={Mail}
          title={search ? 'No matching templates found' : 'No cold email templates yet'}
          description="Published cold email templates will appear here."
        />
      ) : (
        <div className="space-y-10">
          {grouped.map((grp) => (
            <section key={grp.name} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-(--ink)">{grp.name}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {grp.items.map((t) => (
                  <Link
                    key={t.id}
                    href={`/dashboard/cold-email-templates/${t.id}`}
                    className="group rounded-xl border border-(--line) bg-(--panel) p-5 hover:border-(--pri) transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="h-9 w-9 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                          <Mail className="h-4 w-4" />
                        </div>
                        <h3 className="font-display text-sm font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-2 leading-snug">
                          {t.title}
                        </h3>
                      </div>
                      <p className="text-xs text-(--mute) line-clamp-2 leading-relaxed">
                        {t.subject}
                      </p>
                    </div>

                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/15 text-amber-400">
                        {t.category}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
