'use client';

import { useEffect, useState, useMemo } from 'react';
import { Check, Star, ExternalLink, Search, DollarSign } from 'lucide-react';
import { Card, Badge, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentPackageWiseDsaPage() {
  const [tiers, setTiers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDesc, setExpandedDesc] = useState(false);

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');
  const [packageFilter, setPackageFilter] = useState('ALL');
  const [tab, setTab] = useState('ALL');
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/student/packages')
      .then((res) => res.json())
      .then((json) => {
        setTiers(json.tiers || []);
        setQuestions(json.questions || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function toggleSolved(q) {
    const nextStatus = q.status === 'SOLVED' ? 'NOT_STARTED' : 'SOLVED';
    setQuestions((prev) =>
      prev.map((item) => (item.id === q.id ? { ...item, status: nextStatus } : item))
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
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? { ...item, status: q.status } : item))
      );
      addToast('Failed to update progress', 'error');
    }
  }

  async function toggleBookmark(q) {
    const nextBm = !q.bookmarked;
    setQuestions((prev) =>
      prev.map((item) => (item.id === q.id ? { ...item, bookmarked: nextBm } : item))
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
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? { ...item, bookmarked: q.bookmarked } : item))
      );
      addToast('Failed to update bookmark', 'error');
    }
  }

  const stats = useMemo(() => {
    const total = questions.length;
    const solved = questions.filter((q) => q.status === 'SOLVED').length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, pct };
  }, [questions]);

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (search.trim() && !q.title.toLowerCase().includes(search.trim().toLowerCase())) {
        return false;
      }
      if (difficulty !== 'ALL' && q.difficulty !== difficulty) return false;
      if (packageFilter !== 'ALL' && q.packageSlug !== packageFilter) return false;
      if (tab === 'BOOKMARKED' && !q.bookmarked) return false;
      return true;
    });
  }, [questions, search, difficulty, packageFilter, tab]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  const desc =
    'Master data structures and algorithms curated specifically by target compensation packages. Practice targeted problem sets ranging from 3 LPA mass recruiter essentials to 60+ LPA FAANG and top-tier quant interview patterns.';

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
          Package Wise DSA Sheet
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
          {stats.total} Problems • {tiers.length} Package Tiers (3 LPA – 60+ LPA)
        </p>
      </div>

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

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="h-9 w-40 sm:w-48 rounded-full border border-(--line) bg-(--panel) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
            />
          </div>

          <div className="inline-flex items-center rounded-full border border-(--line) bg-(--panel) p-1 gap-1">
            <button
              type="button"
              onClick={() => setTab('ALL')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                tab === 'ALL' ? 'bg-(--bg-secondary) text-(--ink)' : 'text-(--mute) hover:text-(--ink)'
              }`}
            >
              All
            </button>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="bg-transparent px-2 py-1 text-xs font-medium text-(--mute) focus:outline-none cursor-pointer"
            >
              <option value="ALL">Difficulty</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
            <select
              value={packageFilter}
              onChange={(e) => setPackageFilter(e.target.value)}
              className="bg-transparent px-2 py-1 text-xs font-medium text-(--mute) focus:outline-none cursor-pointer"
            >
              <option value="ALL">Package</option>
              {tiers.map((t) => (
                <option key={t.id} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setTab(tab === 'BOOKMARKED' ? 'ALL' : 'BOOKMARKED')}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                tab === 'BOOKMARKED'
                  ? 'bg-(--sun)/15 text-(--sun)'
                  : 'text-(--mute) hover:text-(--ink)'
              }`}
            >
              <Star className="h-3 w-3" />
              Bookmarked
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={DollarSign}
          title="No matching problems"
          description="Try adjusting your search or filters."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-(--line) text-[11px] uppercase tracking-wider text-(--mute)">
              <tr>
                <th className="px-4 py-3.5 w-14">Status</th>
                <th className="px-4 py-3.5">Problem</th>
                <th className="px-4 py-3.5 hidden md:table-cell">Topic</th>
                <th className="px-4 py-3.5 text-center w-20">Practice</th>
                <th className="px-4 py-3.5 text-center w-28">Package</th>
                <th className="px-4 py-3.5 text-center w-24">Difficulty</th>
                <th className="px-4 py-3.5 text-center w-14">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--line)">
              {filtered.map((q, idx) => {
                const problemUrl = q.leetcodeUrl || q.gfgUrl;
                return (
                  <tr key={q.id} className="hover:bg-(--bg-secondary)/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleSolved(q)}
                        aria-label={q.status === 'SOLVED' ? 'Mark unsolved' : 'Mark solved'}
                        className={`h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${
                          q.status === 'SOLVED'
                            ? 'bg-(--pri) border-(--pri) text-black'
                            : 'border-(--line) hover:border-(--pri)'
                        }`}
                      >
                        {q.status === 'SOLVED' && <Check className="h-3.5 w-3.5 stroke-3" />}
                      </button>
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-(--ink)">
                      {problemUrl ? (
                        <a
                          href={problemUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-(--pri-t) transition-colors"
                        >
                          {idx + 1}. {q.title}
                        </a>
                      ) : (
                        <span>
                          {idx + 1}. {q.title}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <span className="inline-flex items-center rounded-full border border-(--line) bg-(--bg-secondary) px-2.5 py-0.5 text-[11px] font-medium text-(--mute)">
                        {q.topic}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      {problemUrl ? (
                        <a
                          href={problemUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open Problem"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-(--line) text-(--ink) hover:border-(--pri) hover:text-(--pri-t) transition-colors"
                        >
                          <PlatformIcon url={problemUrl} className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="text-(--mute)">—</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center rounded-full border border-purple-500/30 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-400 whitespace-nowrap">
                        {q.packageName}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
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
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => toggleBookmark(q)}
                        aria-label={q.bookmarked ? 'Remove bookmark' : 'Save bookmark'}
                        className={`inline-flex p-1.5 rounded-lg transition-colors ${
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
