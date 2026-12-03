'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Building2, ListChecks } from 'lucide-react';
import { PageHeader, Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentCompanyWiseDsaPage() {
  const [companies, setCompanies] = useState([]);
  const [meta, setMeta] = useState({ totalCompanies: 0, totalQuestions: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name-asc');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (sort) params.set('sort', sort);

      fetch(`/api/student/companies?${params.toString()}`)
        .then((res) => res.json())
        .then((json) => {
          if (active) {
            setCompanies(json.companies || []);
            setMeta(json.meta || { totalCompanies: 0, totalQuestions: 0 });
            setLoading(false);
          }
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, sort]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Wise DSA Sheet"
        description={`Practice real DSA interview questions across ${meta.totalCompanies} published companies (${meta.totalQuestions} questions).`}
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-(--mute) absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies (e.g., Google, Amazon, Flipkart...)"
            className="h-10 w-full rounded-xl border border-(--line) bg-(--panel) pl-10 pr-4 text-xs text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="h-10 rounded-xl border border-(--line) bg-(--panel) px-3 text-xs font-medium text-(--ink) focus:outline-none focus:border-(--pri)"
        >
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
          <option value="most-questions">Most Questions</option>
          <option value="recent">Recently Updated</option>
        </select>
      </div>

      {loading ? (
        <CardGridSkeleton count={8} />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="No published companies match your search. Ask your Admin to publish companies."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {companies.map((c) => (
            <Link key={c.id} href={`/dashboard/company-wise-dsa/${c.slug}`} className="group">
              <Card className="p-5 h-full flex flex-col justify-between hover:border-(--pri) transition-colors">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    {c.logoUrl ? (
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        className="h-9 w-9 rounded-lg object-contain bg-(--bg-secondary) p-1 border border-(--line)"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-lg bg-(--pri)/15 border border-(--pri)/30 flex items-center justify-center text-xs font-extrabold text-(--pri-t)">
                        {c.name?.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="font-display text-sm font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors truncate">
                        {c.name}
                      </h2>
                      {c.category && (
                        <p className="text-[11px] text-(--mute) truncate">{c.category}</p>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-(--mute) line-clamp-2 leading-relaxed">
                    {c.description || `Practice curated ${c.name} DSA interview problems.`}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-(--line) flex items-center justify-between text-xs text-(--mute)">
                  <span className="inline-flex items-center gap-1.5 font-medium text-(--ink)">
                    <ListChecks className="h-3.5 w-3.5 text-(--pri)" />
                    {c.questionCount} Questions
                  </span>
                  <span className="text-[11px] text-(--pri-t) font-semibold group-hover:underline">
                    Open →
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
