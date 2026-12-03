'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, ChevronDown, ChevronUp, Check, Star, HelpCircle } from 'lucide-react';
import { Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

function mapDiff(d) {
  const v = (d || '').toUpperCase();
  if (v === 'EASY') return 'Easy';
  if (v === 'HARD') return 'Hard';
  return 'Medium';
}

export default function StudentInterviewTechDetailPage({ params }) {
  const { slug } = use(params);
  const [tech, setTech] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [expanded, setExpanded] = useState({});
  const [solved, setSolved] = useState({});
  const [bookmarked, setBookmarked] = useState({});

  useEffect(() => {
    fetch(`/api/student/most-asked-questions/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        setTech(json?.technology || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  const counts = useMemo(() => {
    const qs = tech?.questions || [];
    return {
      All: qs.length,
      Easy: qs.filter((q) => mapDiff(q.difficulty) === 'Easy').length,
      Medium: qs.filter((q) => mapDiff(q.difficulty) === 'Medium').length,
      Hard: qs.filter((q) => mapDiff(q.difficulty) === 'Hard').length,
      Bookmarked: qs.filter((q) => bookmarked[q.id]).length,
    };
  }, [tech, bookmarked]);

  const filtered = useMemo(() => {
    const qs = tech?.questions || [];
    const q = search.trim().toLowerCase();
    return qs.filter((item) => {
      const diff = mapDiff(item.difficulty);
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Bookmarked' ? !!bookmarked[item.id] : diff === filter);
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        (item.topic && item.topic.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [tech, search, filter, bookmarked]);

  if (loading) return <CardGridSkeleton count={4} />;

  if (!tech) {
    return (
      <EmptyState
        icon={HelpCircle}
        title="Technology not found"
        description="This technology question bank may not be published yet."
        action={
          <Link
            href="/dashboard/interview-questions"
            className="inline-flex items-center gap-1.5 rounded-lg bg-(--pri) px-4 py-2 text-xs font-semibold text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Interview Questions
          </Link>
        }
      />
    );
  }

  const solvedCount = Object.values(solved).filter(Boolean).length;
  const totalCount = tech.questions?.length || 0;
  const pct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/interview-questions"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink)"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Most Asked Questions
      </Link>

      <div className="space-y-3">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
          {tech.name}
        </h1>
        {tech.description && (
          <p className="text-sm text-(--mute) max-w-3xl">{tech.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-4 text-xs text-(--mute)">
          <span>
            Total Questions: <strong className="text-(--ink)">{totalCount}</strong>
          </span>
          <span className="flex items-center gap-2">
            Difficulty Levels:
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-semibold">Easy</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-semibold">Medium</span>
            <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 font-semibold">Hard</span>
          </span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <Card className="px-4 py-3 inline-flex items-center gap-3.5 w-fit">
          <div className="h-11 w-11 rounded-full border-2 border-(--pri) flex items-center justify-center text-xs font-bold text-(--ink)">
            {pct}%
          </div>
          <div>
            <p className="text-xs font-semibold text-(--ink)">Overall Progress</p>
            <p className="text-xs text-(--mute)">
              {solvedCount}/{totalCount}
            </p>
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-(--line) bg-(--panel) p-1.5">
          {['All', 'Easy', 'Medium', 'Hard', 'Bookmarked'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === tab
                  ? 'border border-(--ink)/40 bg-(--bg-secondary) text-(--ink)'
                  : 'text-(--mute) hover:text-(--ink)'
              }`}
            >
              <span>{tab}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-(--bg) text-(--mute)">
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search interview questions..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No questions found"
          description="Try adjusting your filter or search query."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-[56px_1fr_80px_90px_36px] items-center px-4 py-2.5 border-b border-(--line) text-[11px] font-semibold uppercase tracking-wider text-(--mute)">
            <span>Status</span>
            <span>Problem</span>
            <span className="text-center">Revision</span>
            <span className="text-center">Level</span>
            <span />
          </div>

          <div className="divide-y divide-(--line)">
            {filtered.map((q, idx) => {
              const isOpen = !!expanded[q.id];
              const isSolved = !!solved[q.id];
              const isBookmarked = !!bookmarked[q.id];
              const diff = mapDiff(q.difficulty);
              return (
                <div key={q.id}>
                  <div className="grid grid-cols-[56px_1fr_80px_90px_36px] items-center px-4 py-3.5 hover:bg-(--bg-secondary)/40 transition-colors">
                    <div>
                      <button
                        type="button"
                        onClick={() => setSolved((s) => ({ ...s, [q.id]: !s[q.id] }))}
                        className={`h-5 w-5 rounded border flex items-center justify-center transition-colors ${
                          isSolved
                            ? 'bg-(--pri) border-(--pri) text-black'
                            : 'border-(--line) text-transparent hover:border-(--pri)'
                        }`}
                        title="Mark as solved"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpanded((e) => ({ ...e, [q.id]: !e[q.id] }))}
                      className="text-left pr-3 min-w-0"
                    >
                      <span className="text-xs font-mono text-(--mute) mr-2">{idx + 1}.</span>
                      <span className="font-display text-sm font-medium text-(--ink)">{q.question}</span>
                    </button>

                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setBookmarked((b) => ({ ...b, [q.id]: !b[q.id] }))}
                        className={`p-1 rounded transition-colors ${
                          isBookmarked ? 'text-amber-400' : 'text-(--mute) hover:text-(--ink)'
                        }`}
                        title="Bookmark question"
                      >
                        <Star className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="flex justify-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          diff === 'Easy'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : diff === 'Hard'
                              ? 'bg-rose-500/15 text-rose-400'
                              : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {diff}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpanded((e) => ({ ...e, [q.id]: !e[q.id] }))}
                      className="flex justify-center text-(--mute) hover:text-(--ink)"
                    >
                      {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="px-14 pb-4 pt-2 border-t border-(--line)/60 text-sm text-(--ink) whitespace-pre-wrap leading-relaxed bg-(--bg-secondary)/30">
                      {q.answer || 'Answer pending.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
