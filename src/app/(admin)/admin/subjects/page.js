'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, PlaySquare, Pencil, Plus, Video } from 'lucide-react';
import AdminModulePage from '@/components/admin/AdminModulePage';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/student/core-subjects')
      .then((res) => res.json())
      .then((json) => {
        setSubjects(json.subjects || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          title="Core Subjects"
          description="Manage Core Subject playlists, cards, topics, and questions just like the Student Dashboard."
        />
        <Link
          href="/admin/playlists?type=core-subjects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-(--pri) text-white hover:opacity-90 transition-opacity shrink-0"
        >
          <Plus className="h-4 w-4" />
          Manage All Core Playlists
        </Link>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No core subject playlists yet"
          description="Create a playlist with category CORE_CS to see it here."
        />
      ) : (
        <div className="space-y-10">
          {subjects.map((sub) => (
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
                  <div key={p.id} className="group flex flex-col">
                    <Link href={`/admin/subjects/playlist/${p.id}`} className="block">
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-(--line) bg-gradient-to-br from-(--pri)/15 via-(--bg-secondary) to-(--bg) flex items-center justify-center group-hover:border-(--pri) transition-colors">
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
                    </Link>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <Link href={`/admin/subjects/playlist/${p.id}`} className="flex-1 min-w-0">
                        <h3 className="font-display text-sm font-semibold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-2 leading-snug">
                          {p.title}
                        </h3>
                        <p className="text-xs text-(--mute) mt-0.5">{p.totalVideos} Videos</p>
                      </Link>
                      <Link
                        href={`/admin/subjects/playlist/${p.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-(--line) bg-(--bg-secondary) text-(--ink) hover:border-(--pri) hover:text-(--pri-t) transition-colors shrink-0"
                        title="Edit Card, Topics & Questions"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="pt-6 border-t border-(--line)">
        <AdminModulePage
          title="Subject Categories"
          description="Manage CS core subject categories (DBMS, OS, CN, OOPS, COA, Software Engineering)."
          moduleName="subjects"
          columns={[
            { key: 'name', label: 'Subject Name', render: (r) => <span className="font-semibold">{r.name}</span> },
            { key: 'slug', label: 'Slug' },
            { key: 'status', label: 'Status' },
          ]}
          fields={[
            { name: 'name', label: 'Subject Name', required: true, placeholder: 'e.g. Operating Systems' },
            { name: 'slug', label: 'Slug', placeholder: 'e.g. operating-systems' },
            { name: 'description', label: 'Description', type: 'textarea' },
          ]}
        />
      </div>
    </div>
  );
}
