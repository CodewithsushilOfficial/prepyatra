'use client';

import { useEffect, useState, useMemo } from 'react';
import { Check, FileText, Network } from 'lucide-react';
import { Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentSystemDesignPage() {
  const [sheet, setSheet] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [filter, setFilter] = useState('ALL'); // ALL | HLD | LLD
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/student/system-design')
      .then((res) => res.json())
      .then((json) => {
        setSheet(json.sheet || null);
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

  const counts = useMemo(() => {
    const total = questions.length;
    const solved = questions.filter((q) => q.status === 'SOLVED').length;
    const hld = questions.filter((q) => q.level === 'HLD').length;
    const lld = questions.filter((q) => q.level === 'LLD').length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, hld, lld, pct };
  }, [questions]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return questions;
    return questions.filter((q) => q.level === filter);
  }, [questions, filter]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  const desc =
    sheet?.description ||
    'Comprehensive collection of the most frequently asked System Design interview questions including HLD and LLD. Covers designing major systems like Rate Limiter, TinyURL, Twitter, YouTube, and more with article and video references.';

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
          {sheet?.title || 'Top 32 System Design Interview Questions'}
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
                strokeDasharray={`${counts.pct}, 100`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-(--ink)">{counts.pct}%</span>
          </div>
          <div>
            <p className="text-xs font-bold text-(--ink)">Overall Progress</p>
            <p className="text-[11px] text-(--mute)">
              {counts.solved}/{counts.total}
            </p>
          </div>
        </Card>

        <div className="inline-flex items-center rounded-full border border-(--line) bg-(--panel) p-1 gap-1 self-start md:self-auto">
          {[
            { key: 'ALL', label: 'All', count: counts.total },
            { key: 'HLD', label: 'HLD', count: counts.hld },
            { key: 'LLD', label: 'LLD', count: counts.lld },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                filter === item.key
                  ? 'bg-(--bg-secondary) text-(--ink)'
                  : 'text-(--mute) hover:text-(--ink)'
              }`}
            >
              <span>{item.label}</span>
              <span className="rounded-full bg-(--bg) px-1.5 py-0.5 text-[10px] text-(--mute)">
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Network}
          title="No system design questions found"
          description="Try selecting a different filter."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-(--line) text-[11px] uppercase tracking-wider text-(--mute)">
              <tr>
                <th className="px-4 py-3.5 w-14">Status</th>
                <th className="px-4 py-3.5">Problem</th>
                <th className="px-4 py-3.5 hidden md:table-cell">Companies</th>
                <th className="px-4 py-3.5 text-center w-20">Article</th>
                <th className="px-4 py-3.5 text-center w-20">Video</th>
                <th className="px-4 py-3.5 text-center w-24">Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--line)">
              {filtered.map((q) => (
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
                    {q.displayOrder}. {q.title}
                  </td>

                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {q.companies.slice(0, 3).map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center rounded-full border border-(--line) bg-(--bg-secondary) px-2.5 py-0.5 text-[11px] font-medium text-(--mute)"
                        >
                          {c}
                        </span>
                      ))}
                      {q.companies.length > 3 && (
                        <span
                          title={q.companies.slice(3).join(', ')}
                          className="text-[11px] text-(--mute)"
                        >
                          +{q.companies.length - 3}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    {q.articleUrl ? (
                      <a
                        href={q.articleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Read Article"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-(--line) text-(--ink) hover:border-(--pri) transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-(--mute)">
                        <FileText className="h-3.5 w-3.5 inline opacity-40" />
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    {q.youtubeUrl ? (
                      <a
                        href={q.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Watch Video"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-(--line) hover:border-(--pri) transition-colors"
                      >
                        <PlatformIcon url={q.youtubeUrl} className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-(--mute) opacity-40">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        q.level === 'HLD'
                          ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                          : 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                      }`}
                    >
                      {q.level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
