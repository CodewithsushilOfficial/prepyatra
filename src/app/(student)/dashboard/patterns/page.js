'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Check,
  Star,
  ExternalLink,
  Search,
  GitBranch,
} from 'lucide-react';
import { Card, Badge, ProgressBar, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentPatternsPage() {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [openPatterns, setOpenPatterns] = useState({});
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/student/patterns')
      .then((res) => res.json())
      .then((json) => {
        const list = json.patterns || [];
        setPatterns(list);
        if (list.length > 0) {
          setOpenPatterns({ [list[0].id]: true });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function toggleSolved(q) {
    const nextStatus = q.status === 'SOLVED' ? 'NOT_STARTED' : 'SOLVED';
    setPatterns((prev) =>
      prev.map((p) => ({
        ...p,
        questions: p.questions.map((item) =>
          item.id === q.id ? { ...item, status: nextStatus } : item
        ),
      }))
    );
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.id, status: nextStatus }),
      });
      if (!res.ok) throw new Error('Failed');
      addToast(nextStatus === 'SOLVED' ? 'Marked as solved' : 'Marked as not started', 'success');
    } catch {
      addToast('Failed to update progress', 'error');
    }
  }

  async function toggleBookmark(q) {
    const nextBm = !q.bookmarked;
    setPatterns((prev) =>
      prev.map((p) => ({
        ...p,
        questions: p.questions.map((item) =>
          item.id === q.id ? { ...item, bookmarked: nextBm } : item
        ),
      }))
    );
    try {
      const res = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: q.id }),
      });
      if (!res.ok) throw new Error('Failed');
      addToast(nextBm ? 'Saved to bookmarks' : 'Removed from bookmarks', 'success');
    } catch {
      addToast('Failed to update bookmark', 'error');
    }
  }

  const overall = useMemo(() => {
    const seen = new Map();
    for (const p of patterns) {
      for (const q of p.questions) {
        if (!seen.has(q.id)) seen.set(q.id, q.status);
      }
    }
    const total = seen.size;
    const solved = Array.from(seen.values()).filter((s) => s === 'SOLVED').length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, pct };
  }, [patterns]);

  const filteredPatterns = useMemo(() => {
    const s = search.trim().toLowerCase();
    return patterns
      .map((p) => {
        const qs = p.questions.filter((q) => {
          if (s && !q.title.toLowerCase().includes(s) && !p.name.toLowerCase().includes(s)) {
            return false;
          }
          if (difficulty !== 'ALL' && q.difficulty !== difficulty) return false;
          if (statusFilter === 'SOLVED' && q.status !== 'SOLVED') return false;
          if (statusFilter === 'UNSOLVED' && q.status === 'SOLVED') return false;
          if (statusFilter === 'BOOKMARKED' && !q.bookmarked) return false;
          return true;
        });
        return { ...p, filteredQuestions: qs };
      })
      .filter((p) => (!s && difficulty === 'ALL' && statusFilter === 'ALL') || p.filteredQuestions.length > 0);
  }, [patterns, search, difficulty, statusFilter]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  const desc =
    'Master Data Structures & Algorithms (DSA) with the ultimate interview preparation sheet. Designed by experienced Software Engineers, this roadmap covers essential coding patterns to improve problem-solving, strengthen coding skills, and help you crack software engineering interviews.';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
          20 Essential DSA Patterns
        </h1>
        <div className="text-xs sm:text-sm text-(--mute) max-w-4xl leading-relaxed">
          <p className={expandedDesc ? '' : 'line-clamp-2'}>{desc}</p>
          <button
            type="button"
            onClick={() => setExpandedDesc((v) => !v)}
            className="text-xs font-semibold text-(--pri-t) hover:underline mt-1"
          >
            {expandedDesc ? 'Read Less' : 'Read More'}
          </button>
        </div>
        <p className="text-xs font-medium text-(--mute)">
          By PrepYatra Platform • {overall.total} Problems
        </p>
      </div>

      {/* Overall Progress & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Card className="px-4 py-3 inline-flex items-center gap-3.5 self-start">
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
                strokeDasharray={`${overall.pct}, 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-(--ink)">{overall.pct}%</span>
          </div>
          <div>
            <p className="text-xs font-bold text-(--ink)">Overall Progress</p>
            <p className="text-[11px] text-(--mute)">
              {overall.solved}/{overall.total}
            </p>
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or patterns..."
              className="h-9 w-48 sm:w-56 rounded-full border border-(--line) bg-(--panel) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
            />
          </div>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="h-9 rounded-full border border-(--line) bg-(--panel) px-3 text-xs text-(--ink)"
          >
            <option value="ALL">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-full border border-(--line) bg-(--panel) px-3 text-xs text-(--ink)"
          >
            <option value="ALL">All Status</option>
            <option value="SOLVED">Solved</option>
            <option value="UNSOLVED">Unsolved</option>
            <option value="BOOKMARKED">Bookmarked</option>
          </select>
        </div>
      </div>

      {/* Pattern Accordions */}
      {filteredPatterns.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No patterns or questions found"
          description="Try adjusting your search or filters."
        />
      ) : (
        <div className="space-y-3">
          {filteredPatterns.map((p) => {
            const isOpen = !!openPatterns[p.id] || search.trim().length > 0;
            const totalQ = p.questions.length;
            const solvedQ = p.questions.filter((q) => q.status === 'SOLVED').length;
            const pct = totalQ > 0 ? Math.round((solvedQ / totalQ) * 100) : 0;

            return (
              <Card key={p.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setOpenPatterns((prev) => ({ ...prev, [p.id]: !prev[p.id] }))
                  }
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-(--bg-secondary)/40 transition-colors text-left"
                >
                  <span className="font-display text-sm sm:text-base font-bold text-(--ink)">
                    {p.name}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-(--mute)">
                      {solvedQ}/{totalQ}
                    </span>
                    <div className="w-24 hidden sm:block">
                      <ProgressBar value={pct} />
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-(--mute)" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-(--mute)" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-(--line) bg-(--bg-secondary)/20">
                    <div className="px-5 py-2.5 border-b border-(--line) flex items-center justify-between text-xs font-semibold text-(--mute)">
                      <span>General</span>
                      <span>
                        {solvedQ}/{totalQ}
                      </span>
                    </div>

                    {p.filteredQuestions.length === 0 ? (
                      <div className="px-5 py-6 text-center text-xs text-(--mute)">
                        No published questions in this pattern yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-(--line)">
                        {p.filteredQuestions.map((q) => {
                          const problemUrl = q.leetcodeUrl || q.gfgUrl;
                          return (
                            <div
                              key={q.id}
                              className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-(--bg-secondary)/40 transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleSolved(q)}
                                  aria-label={q.status === 'SOLVED' ? 'Mark unsolved' : 'Mark solved'}
                                  className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                    q.status === 'SOLVED'
                                      ? 'bg-(--pri) border-(--pri) text-black'
                                      : 'border-(--line) hover:border-(--pri)'
                                  }`}
                                >
                                  {q.status === 'SOLVED' && <Check className="h-3.5 w-3.5 stroke-3" />}
                                </button>
                                <span className="text-xs sm:text-sm font-medium text-(--ink) truncate">
                                  {q.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                {problemUrl && (
                                  <a
                                    href={problemUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open Problem"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-(--line) text-(--ink) hover:border-(--pri) hover:text-(--pri-t) transition-colors"
                                  >
                                    <PlatformIcon url={problemUrl} className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                <Badge
                                  variant={
                                    q.difficulty === 'EASY'
                                      ? 'primary'
                                      : q.difficulty === 'MEDIUM'
                                      ? 'warning'
                                      : 'danger'
                                  }
                                >
                                  {q.difficulty === 'EASY'
                                    ? 'Easy'
                                    : q.difficulty === 'MEDIUM'
                                    ? 'Medium'
                                    : 'Hard'}
                                </Badge>
                                <button
                                  type="button"
                                  onClick={() => toggleBookmark(q)}
                                  aria-label={q.bookmarked ? 'Remove bookmark' : 'Save bookmark'}
                                  className={`p-1 rounded-lg transition-colors ${
                                    q.bookmarked
                                      ? 'text-(--sun)'
                                      : 'text-(--mute) hover:text-(--ink)'
                                  }`}
                                >
                                  <Star
                                    className="h-4 w-4"
                                    fill={q.bookmarked ? 'currentColor' : 'none'}
                                  />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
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
