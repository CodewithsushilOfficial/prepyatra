'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlaySquare } from 'lucide-react';
import { PageHeader, Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentDsaPlaylistsPage() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/playlists?type=DSA')
      .then((res) => res.json())
      .then((json) => {
        setPlaylists(json.playlists || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="DSA Playlists"
        description="Comprehensive video playlists to master data structures and algorithms."
      />

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : playlists.length === 0 ? (
        <EmptyState
          icon={PlaySquare}
          title="No playlists published yet"
          description="Published DSA playlists will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlists.map((p) => (
            <Link key={p.id} href={`/dashboard/dsa-playlists/${p.slug}`} className="group">
              <Card className="overflow-hidden hover:border-(--pri) transition-colors h-full flex flex-col">
                <div className="aspect-video w-full bg-(--bg-secondary) border-b border-(--line) overflow-hidden flex items-center justify-center">
                  {p.thumbnailUrl ? (
                    <img
                      src={p.thumbnailUrl}
                      alt={p.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <PlaySquare className="h-10 w-10 text-(--pri)" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-2">
                      {p.title}
                    </h2>
                    {p.educator && (
                      <p className="text-xs text-(--mute) mt-1">By {p.educator}</p>
                    )}
                  </div>
                  <p className="text-xs text-(--mute) mt-3">
                    {p.totalLessons} Videos
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
