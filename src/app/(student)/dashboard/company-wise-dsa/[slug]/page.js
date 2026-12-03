'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Star,
  ExternalLink,
  Search,
} from 'lucide-react';
import { Card, Badge, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentCompanyDetailPage({ params }) {
  const { slug } = use(params);
  const [company, setCompany] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedDesc, setExpandedDesc] = useState(false);

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');
  const [popularityFilter, setPopularityFilter] = useState('ALL');
  const [tab, setTab] = useState('ALL'); // ALL | BOOKMARKED | UNSOLVED
  const { addToast } = useToast();

  useEffect(() => {
    fetch(`/api/student/companies/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Company not found');
        setCompany(json.company);
        setQuestions(json.questions || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [slug]);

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
      if (popularityFilter !== 'ALL' && q.popularity !== popularityFilter) return false;
      if (tab === 'BOOKMARKED' && !q.bookmarked) return false;
      if (tab === 'UNSOLVED' && q.status === 'SOLVED') return false;
      return true;
    });
  }, [questions, search, difficulty, popularityFilter, tab]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  if (error || !company) {
    return (
      <EmptyState
        title={error || 'Company not found'}
        description="This company may not be published yet."
        action={
          <Link
            href="/dashboard/company-wise-dsa"
            className="inline-flex items-center gap-1.5 rounded-lg bg-(--pri) px-4 py-2 text-xs font-semibold text-black"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Companies
          </Link>
        }
      />
    );
  }

  const desc = (company.description || `Prepare for ${company.name} technical interviews.`)
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/company-wise-dsa"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink) transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Company Wise DSA
      </Link>

      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-3.5">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={company.name}
              className="h-10 w-10 rounded-xl object-contain bg-(--bg-secondary) p-1 border border-(--line)"
            />
          ) : (
            <div className="h-10 w-10 rounded-xl bg-(--pri)/15 border border-(--pri)/30 flex items-center justify-center text-xs font-extrabold text-(--pri-t)">
              {company.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
            {company.name} DSA Interview Questions
          </h1>
        </div>

        <div className="text-xs sm:text-sm text-(--mute) max-w-4xl leading-relaxed">
          <p className={expandedDesc ? '' : 'line-clamp-2'}>{desc}</p>
          {desc.length > 140 && (
            <button
              type="button"
              onClick={() => setExpandedDesc((v) => !v)}
              className="text-xs font-semibold text-(--pri-t) hover:underline mt-1"
            >
              {expandedDesc ? 'Show Less' : 'Read More'}
            </button>
          )}
        </div>

        <p className="text-xs font-medium text-(--mute)">{stats.total} Problems</p>
      </div>

      {/* Progress & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Card className="px-4 py-3 inline-flex items-center gap-3.5 self-start">
          <div className="relative h-11 w-11 flex items-center justify-center">
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="var(--line)"
                strokeWidth="3"
              />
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
              value={popularityFilter}
              onChange={(e) => setPopularityFilter(e.target.value)}
              className="bg-transparent px-2 py-1 text-xs font-medium text-(--mute) focus:outline-none cursor-pointer"
            >
              <option value="ALL">Popularity</option>
              <option value="Very Hot">Very Hot</option>
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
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

      {/* Questions Table */}
      {filtered.length === 0 ? (
        <EmptyState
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
                <th className="px-4 py-3.5 hidden md:table-cell">Tags</th>
                <th className="px-4 py-3.5 text-center w-16">Link</th>
                <th className="px-4 py-3.5 text-center w-24">Difficulty</th>
                <th className="px-4 py-3.5 text-center hidden sm:table-cell w-28">Popularity</th>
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
                      <div className="flex flex-wrap gap-1.5">
                        {(q.tags || [q.topicTitle]).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center rounded-full border border-(--line) bg-(--bg-secondary) px-2.5 py-0.5 text-[11px] font-medium text-(--mute)"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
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

                    <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          q.popularity === 'Very Hot'
                            ? 'bg-red-500/15 text-red-400 border-red-500/30'
                            : q.popularity === 'Hot'
                            ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
                            : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {q.popularity || 'Hot'}
                      </span>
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
