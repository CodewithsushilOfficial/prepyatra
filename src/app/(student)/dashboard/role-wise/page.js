'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Search,
  Code2,
  Database,
  Cloud,
  ShieldCheck,
  ListChecks,
} from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

function getCategoryIcon(category) {
  if (category === 'Data & AI') return Database;
  if (category === 'DevOps & Cloud') return Cloud;
  if (category === 'Security & QA') return ShieldCheck;
  return Code2;
}

export default function StudentRoleWisePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/student/role-wise')
      .then((res) => res.json())
      .then((json) => {
        setCategories(json.categories || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((cat) => ({
        ...cat,
        roles: cat.roles.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            (r.description && r.description.toLowerCase().includes(q)) ||
            cat.name.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.roles.length > 0);
  }, [categories, search]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <PageHeader
          title="Role-Wise Interview Questions"
          description="Comprehensive interview questions organized by tech roles - from Frontend to AI/ML, DevOps to Security"
        />

        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roles (e.g., Frontend, Data Scientist, DevOps...)"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-(--line) bg-(--panel) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={8} />
      ) : filteredCategories.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={search ? 'No matching roles found' : 'No roles published yet'}
          description="Published Role-Wise interview tracks will appear here."
        />
      ) : (
        <div className="space-y-10">
          {filteredCategories.map((cat) => {
            const Icon = getCategoryIcon(cat.name);
            return (
              <section key={cat.name} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-(--ink)">{cat.name}</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {cat.roles.map((r) => (
                    <Link
                      key={r.id}
                      href={`/dashboard/role-wise/${r.slug}`}
                      className="group rounded-xl border border-(--line) bg-(--panel) p-5 hover:border-(--pri) transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-(--pri)/15 text-(--pri) flex items-center justify-center shrink-0">
                            <Icon className="h-4 w-4" />
                          </div>
                          <h3 className="font-display text-sm font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-1">
                            {r.name}
                          </h3>
                        </div>
                        {r.description && (
                          <p className="text-xs text-(--mute) line-clamp-2 leading-relaxed">
                            {r.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-(--mute) pt-1">
                        <ListChecks className="h-3.5 w-3.5" />
                        <span>{r.totalQuestions} Questions</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
