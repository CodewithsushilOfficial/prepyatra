'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { FileText, Search, Calendar } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentNotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All Categories');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/student/modules/notes')
      .then((res) => res.json())
      .then((json) => {
        setNotes(json.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(notes.map((n) => n.category).filter(Boolean));
    return ['All Categories', ...Array.from(set)];
  }, [notes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      const matchesCat = category === 'All Categories' || n.category === category;
      const matchesSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        (n.category && n.category.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [notes, category, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notes"
        description="Curated PDF study notes — click any card to open the PDF in-page."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink) focus:outline-none focus:border-(--pri)"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <span className="text-xs text-(--mute)">
            <strong className="text-(--ink)">{filtered.length}</strong> notes found
          </span>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by title or category..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No notes found"
          description="Try selecting a different category or search term."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((n) => {
            const hasThumb = n.content && n.content.startsWith('http');
            return (
              <Link
                key={n.id}
                href={`/dashboard/notes/${n.slug}`}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-(--line) bg-(--panel) hover:border-(--pri) transition-colors block"
              >
                {hasThumb ? (
                  <img
                    src={n.content}
                    alt={n.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-(--bg-secondary)">
                    <FileText className="h-12 w-12 text-(--pri)" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/75 text-white border border-white/15 backdrop-blur-sm">
                  {n.category}
                </span>

                <div className="absolute bottom-0 left-0 right-0 p-4 space-y-1">
                  <h3 className="font-display text-sm font-bold text-white line-clamp-2 group-hover:text-(--pri) transition-colors">
                    {n.title}
                  </h3>
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-zinc-300">
                    <Calendar className="h-3 w-3" />
                    {new Date(n.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
