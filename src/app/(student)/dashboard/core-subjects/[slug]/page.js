'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  PlaySquare,
  Video,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import { PageHeader, Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentCoreSubjectDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedChapter, setExpandedChapter] = useState(null);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/student/core-subjects/${slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={3} />
      </div>
    );
  }

  if (!data?.subject) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Subject not found"
        description="This core subject may not be published yet."
      />
    );
  }

  const { subject, playlists } = data;
  const totalVideos = playlists.reduce((acc, p) => acc + (p.totalVideos || 0), 0);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Link
          href="/dashboard/core-subjects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink) transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Core Subjects
        </Link>

        <PageHeader title={subject.name} description={showFullDesc ? subject.description : undefined} />

        {subject.description && !showFullDesc && (
          <p className="text-sm text-(--mute) line-clamp-2">{subject.description}</p>
        )}
        {subject.description && subject.description.length > 140 && (
          <button
            type="button"
            onClick={() => setShowFullDesc((v) => !v)}
            className="text-xs font-medium text-(--pri-t) hover:underline"
          >
            {showFullDesc ? 'Read Less' : 'Read More'}
          </button>
        )}
      </div>

      {/* Subject Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs text-(--mute)">Playlists</p>
          <p className="font-display text-2xl font-bold text-(--ink) mt-1">{playlists.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-(--mute)">Total Videos</p>
          <p className="font-display text-2xl font-bold text-(--ink) mt-1">{totalVideos}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-(--mute)">Topics / Chapters</p>
          <p className="font-display text-2xl font-bold text-(--ink) mt-1">{subject.chapters.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-(--mute)">Last Updated</p>
          <p className="font-display text-sm font-semibold text-(--ink) mt-2">
            {new Date(subject.updatedAt).toLocaleDateString()}
          </p>
        </Card>
      </div>

      {/* Learning Playlists */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-(--ink)">Learning Playlists</h2>
        {playlists.length === 0 ? (
          <EmptyState
            icon={PlaySquare}
            title="No learning playlists available"
            description="Playlists for this subject will appear here once published."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {playlists.map((p) => (
              <Link key={p.id} href={`/dashboard/core-subjects/playlist/${p.slug}`} className="group block h-full">
                <Card className="overflow-hidden hover:border-(--pri) hover:shadow-md transition-all duration-200 h-full flex flex-col">
                  <div className="relative aspect-video w-full bg-gradient-to-br from-(--pri)/10 via-(--bg-secondary) to-(--bg) border-b border-(--line) overflow-hidden flex items-center justify-center">
                    {p.thumbnailUrl ? (
                      <img
                        src={p.thumbnailUrl}
                        alt={p.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-xl bg-(--pri)/15 text-(--pri) flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                        <PlaySquare className="h-6 w-6" />
                      </div>
                    )}
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-(--bg)/90 backdrop-blur-sm border border-(--line) text-(--ink)">
                      <Video className="h-3 w-3 text-(--pri)" />
                      {p.totalVideos}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="font-display text-sm font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-2 leading-snug">
                        {p.title}
                      </h3>
                      {p.educator && <p className="text-xs text-(--mute)">By {p.educator}</p>}
                    </div>
                    <div className="pt-2.5 border-t border-(--line)/60 flex items-center justify-between text-xs">
                      <span className="text-(--mute)">{p.totalVideos} Videos</span>
                      <span className="inline-flex items-center gap-1 font-medium text-(--pri-t) group-hover:translate-x-0.5 transition-transform">
                        Watch Playlist
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Topic-Wise Chapters */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-(--ink)">Topics & Notes</h2>
        {subject.chapters.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Topics will be added soon"
            description="Structured topic notes and interview questions for this subject will appear here."
          />
        ) : (
          <div className="space-y-3">
            {subject.chapters.map((ch, idx) => {
              const isOpen = expandedChapter === ch.id;
              return (
                <Card key={ch.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedChapter(isOpen ? null : ch.id)}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-(--bg-secondary)/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-semibold text-(--mute)">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-sm font-semibold text-(--ink)">{ch.title}</span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-(--mute)" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-(--mute)" />
                    )}
                  </button>
                  {isOpen && ch.content && (
                    <div className="px-4 pb-4 pt-2 border-t border-(--line) text-sm text-(--ink) whitespace-pre-wrap">
                      {ch.content}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
