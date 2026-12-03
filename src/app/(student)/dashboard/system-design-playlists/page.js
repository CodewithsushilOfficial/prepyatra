'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Cpu, PlaySquare, Search } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentSystemDesignPlaylistsPage() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/student/playlists?type=SYSTEM_DESIGN')
      .then((res) => res.json())
      .then((json) => {
        setPlaylists(json.playlists || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return playlists.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.educator && p.educator.toLowerCase().includes(q));
      const isLLD =
        p.title.toLowerCase().includes('lld') ||
        p.title.toLowerCase().includes('low level design');
      const matchesType =
        typeFilter === 'ALL' ||
        (typeFilter === 'LLD' && isLLD) ||
        (typeFilter === 'HLD' && !isLLD);
      return matchesSearch && matchesType;
    });
  }, [playlists, search, typeFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          title="System Design Playlists"
          description="Master system design concepts with comprehensive video tutorials covering HLD and LLD."
        />
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {['ALL', 'HLD', 'LLD'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                typeFilter === t
                  ? 'bg-(--pri) text-black border-(--pri)'
                  : 'bg-(--bg-secondary) text-(--mute) border-(--line) hover:text-(--ink)'
              }`}
            >
              {t}
            </button>
          ))}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search playlists or creators..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title={search || typeFilter !== 'ALL' ? 'No matching playlists found' : 'No System Design Playlists available yet'}
          description="Published HLD and LLD playlists will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((p) => (
            <Link key={p.id} href={`/dashboard/system-design-playlists/${p.slug}`} className="group block">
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
      )}
    </div>
  );
}
