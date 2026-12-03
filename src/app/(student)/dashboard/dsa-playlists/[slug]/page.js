'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ChevronDown, ChevronUp, Check, Star, PlaySquare } from 'lucide-react';
import { Card, ProgressBar, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';

export default function StudentDsaPlaylistDetailPage({ params }) {
  const { slug } = use(params);
  const pathname = usePathname();
  const isCoreSubject = pathname?.startsWith('/dashboard/core-subjects');
  const isSystemDesign = pathname?.startsWith('/dashboard/system-design-playlists');
  const backHref = isCoreSubject
    ? '/dashboard/core-subjects'
    : isSystemDesign
      ? '/dashboard/system-design-playlists'
      : '/dashboard/dsa-playlists';
  const backLabel = isCoreSubject
    ? 'Back to Core Subjects'
    : isSystemDesign
      ? 'Back to System Design Playlists'
      : 'Back to DSA Playlists';
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [openSections, setOpenSections] = useState({});
  const [completed, setCompleted] = useState({});
  const [revisions, setRevisions] = useState({});

  useEffect(() => {
    const category = isCoreSubject ? 'CORE_CS' : isSystemDesign ? 'SYSTEM_DESIGN' : 'DSA';
    fetch(`/api/student/playlists/${encodeURIComponent(slug)}?category=${category}`)
      .then((res) => res.json())
      .then((json) => {
        setPlaylist(json.playlist || null);
        if (json.playlist?.sections?.length > 0) {
          setOpenSections({ [json.playlist.sections[0].id]: true });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  const stats = useMemo(() => {
    if (!playlist) return { total: 0, solved: 0, pct: 0 };
    const allLessons = playlist.sections.flatMap((s) => s.lessons || []);
    const total = allLessons.length;
    const solved = allLessons.filter((l) => completed[l.id]).length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, pct };
  }, [playlist, completed]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={3} />
      </div>
    );
  }

  if (!playlist) {
    return (
      <EmptyState
        icon={PlaySquare}
        title="Playlist not found"
        description="This playlist may not be published yet."
        action={
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-(--pri) px-4 py-2 text-xs font-semibold text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {backLabel}
          </Link>
        }
      />
    );
  }

  const desc = playlist.description || '';

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink)"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {backLabel}
      </Link>

      <div className="space-y-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
          {playlist.title}
        </h1>
        {desc && (
          <div className="text-xs sm:text-sm text-(--mute) max-w-4xl leading-relaxed">
            <p className={expandedDesc ? '' : 'line-clamp-2'}>{desc}</p>
            {desc.length > 140 && (
              <button
                type="button"
                onClick={() => setExpandedDesc((v) => !v)}
                className="text-xs font-semibold text-(--pri-t) hover:underline mt-1"
              >
                {expandedDesc ? 'Read Less' : 'Read More'}
              </button>
            )}
          </div>
        )}
        <p className="text-xs font-medium text-(--mute)">
          Creator: {playlist.educator || 'PrepYatra'} • Total Videos: {stats.total}
        </p>
      </div>

      <Card className="px-4 py-3 inline-flex items-center gap-3.5">
        <div className="relative h-11 w-11 flex items-center justify-center">
          <svg className="h-11 w-11 -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="var(--pri)"
              strokeWidth="3"
              strokeDasharray={`${stats.pct}, 100`}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-[10px] font-bold text-(--ink)">{stats.pct}%</span>
        </div>
        <div>
          <p className="text-xs font-bold text-(--ink)">Overall Progress</p>
          <p className="text-[11px] text-(--mute)">
            {stats.solved}/{stats.total}
          </p>
        </div>
      </Card>

      {playlist.sections.length === 0 ? (
        <EmptyState
          title="No sections published yet"
          description="Sections and video lessons will appear here once published."
        />
      ) : (
        <div className="space-y-3">
          {playlist.sections.map((sec) => {
            const isOpen = !!openSections[sec.id];
            const lessons = sec.lessons || [];
            const secSolved = lessons.filter((l) => completed[l.id]).length;
            const secPct = lessons.length > 0 ? Math.round((secSolved / lessons.length) * 100) : 0;

            return (
              <Card key={sec.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setOpenSections((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }))
                  }
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-(--bg-secondary)/40 transition-colors text-left"
                >
                  <span className="font-display text-sm sm:text-base font-bold text-(--ink)">
                    {sec.title}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-24 hidden sm:block">
                      <ProgressBar value={secPct} />
                    </div>
                    <span className="text-xs font-medium text-(--mute)">
                      {secSolved} / {lessons.length}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-(--mute)" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-(--mute)" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-(--line)">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-(--line) text-[11px] uppercase tracking-wider text-(--mute) bg-(--bg-secondary)/30">
                        <tr>
                          <th className="px-4 py-2.5 w-14">Status</th>
                          <th className="px-4 py-2.5">Problem</th>
                          <th className="px-4 py-2.5 text-center w-24">Resource</th>
                          <th className="px-4 py-2.5 text-center w-20">Revision</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-(--line)">
                        {lessons.map((l, idx) => (
                          <tr key={l.id} className="hover:bg-(--bg-secondary)/30 transition-colors">
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setCompleted((prev) => ({ ...prev, [l.id]: !prev[l.id] }))
                                }
                                className={`h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${
                                  completed[l.id]
                                    ? 'bg-(--pri) border-(--pri) text-black'
                                    : 'border-(--line) hover:border-(--pri)'
                                }`}
                              >
                                {completed[l.id] && <Check className="h-3.5 w-3.5 stroke-3" />}
                              </button>
                            </td>
                            <td className="px-4 py-3 font-medium text-(--ink)">
                              {idx + 1}. {l.title}
                            </td>
                            <td className="px-4 py-3 text-center">
                              {l.videoUrl ? (
                                <a
                                  href={l.videoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-(--line) hover:border-(--pri)"
                                >
                                  <PlatformIcon url={l.videoUrl} className="h-4 w-4" />
                                </a>
                              ) : (
                                <span className="text-(--mute)">—</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setRevisions((prev) => ({ ...prev, [l.id]: !prev[l.id] }))
                                }
                                className={`p-1 rounded-lg ${
                                  revisions[l.id] ? 'text-(--sun)' : 'text-(--mute)'
                                }`}
                              >
                                <Star
                                  className="h-4 w-4"
                                  fill={revisions[l.id] ? 'currentColor' : 'none'}
                                />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
