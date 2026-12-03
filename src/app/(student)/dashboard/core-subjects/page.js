'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { BookOpen, PlaySquare, Search, ArrowRight, Video } from 'lucide-react';
import { PageHeader, Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentCoreSubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/student/core-subjects')
      .then((res) => res.json())
      .then((json) => {
        setSubjects(json.subjects || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects
      .map((sub) => ({
        ...sub,
        playlists: sub.playlists.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            (p.educator && p.educator.toLowerCase().includes(q)) ||
            sub.name.toLowerCase().includes(q)
        ),
      }))
      .filter((sub) => sub.playlists.length > 0);
  }, [subjects, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          title="Core Subjects"
          description="Master essential computer science subjects (DBMS, Operating Systems, OOPS) through structured video playlists."
        />
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subjects or educators..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filteredSubjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={search ? 'No matching playlists found' : 'No core subjects published yet'}
          description={search ? 'Try a different keyword or educator name.' : 'Published Core Subject playlists will appear here.'}
        />
      ) : (
        <div className="space-y-10">
          {filteredSubjects.map((sub) => (
            <section key={sub.name} className="space-y-4">
              <div className="flex items-center justify-between border-b border-(--line) pb-2">
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-md bg-(--pri)/10 text-(--pri) flex items-center justify-center">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-lg font-bold text-(--ink)">{sub.name}</h2>
                </div>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-(--bg-secondary) border border-(--line) text-(--mute)">
                  {sub.playlists.length} {sub.playlists.length === 1 ? 'Playlist' : 'Playlists'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {sub.playlists.map((p) => (
                  <Link key={p.id} href={`/dashboard/core-subjects/playlist/${p.slug}`} className="group block">
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-(--line) bg-gradient-to-br from-(--pri)/15 via-(--bg-secondary) to-(--bg) flex items-center justify-center group-hover:border-(--pri) transition-colors">
                      {p.thumbnailUrl ? (
                        <img
                          src={p.thumbnailUrl}
                          alt={p.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 p-4 text-center">
                          <PlaySquare className="h-9 w-9 text-(--pri) group-hover:scale-110 transition-transform duration-200" />
                          {p.educator && (
                            <span className="text-xs font-semibold text-(--ink)">{p.educator}</span>
                          )}
                        </div>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-sm font-semibold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-2 leading-snug">
                      {p.title}
                    </h3>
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
