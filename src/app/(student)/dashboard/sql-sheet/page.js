'use client';

import { useEffect, useState, useMemo, Fragment } from 'react';
import { Check, Star, ChevronDown, ChevronUp, Database, Copy } from 'lucide-react';
import { Card, Badge, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function StudentSqlSheetPage() {
  const [sheet, setSheet] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState('ALL'); // ALL | EASY | MEDIUM | HARD | BOOKMARKED
  const { addToast } = useToast();

  useEffect(() => {
    fetch('/api/student/sql-sheet')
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
      addToast(nextBm ? 'Added to revision' : 'Removed from revision', 'success');
    } catch {
      setQuestions((prev) =>
        prev.map((item) => (item.id === q.id ? { ...item, bookmarked: q.bookmarked } : item))
      );
      addToast('Failed to update revision', 'error');
    }
  }

  const counts = useMemo(() => {
    const total = questions.length;
    const solved = questions.filter((q) => q.status === 'SOLVED').length;
    const easy = questions.filter((q) => q.difficulty === 'EASY').length;
    const medium = questions.filter((q) => q.difficulty === 'MEDIUM').length;
    const hard = questions.filter((q) => q.difficulty === 'HARD').length;
    const bookmarked = questions.filter((q) => q.bookmarked).length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, easy, medium, hard, bookmarked, pct };
  }, [questions]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return questions;
    if (filter === 'BOOKMARKED') return questions.filter((q) => q.bookmarked);
    return questions.filter((q) => q.difficulty === filter);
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
    'Comprehensive collection of the most frequently asked SQL query interview questions. Covers SELECT operations, JOINs, subqueries, aggregations, window functions, and complex real-world scenarios. Each query is production-ready and commonly asked in technical interviews at top companies.';

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink)">
          {sheet?.title || 'Top 110 Most Asked SQL Interview Queries'}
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

        <div className="inline-flex flex-wrap items-center rounded-full border border-(--line) bg-(--panel) p-1 gap-1 self-start md:self-auto">
          {[
            { key: 'ALL', label: 'All', count: counts.total },
            { key: 'EASY', label: 'Easy', count: counts.easy },
            { key: 'MEDIUM', label: 'Medium', count: counts.medium },
            { key: 'HARD', label: 'Hard', count: counts.hard },
            { key: 'BOOKMARKED', label: 'Bookmarked', count: counts.bookmarked },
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
          icon={Database}
          title="No SQL questions found"
          description="Try selecting a different filter."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-(--line) text-[11px] uppercase tracking-wider text-(--mute)">
              <tr>
                <th className="px-4 py-3.5 w-14">Status</th>
                <th className="px-4 py-3.5">Problem</th>
                <th className="px-4 py-3.5 text-center w-20">Revision</th>
                <th className="px-4 py-3.5 text-center w-24">Level</th>
                <th className="px-4 py-3.5 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-(--line)">
              {filtered.map((q) => {
                const isOpen = openId === q.id;
                return (
                  <Fragment key={q.id}>
                    <tr className="hover:bg-(--bg-secondary)/30 transition-colors">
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

                      <td
                        className="px-4 py-3.5 font-semibold text-(--ink) cursor-pointer"
                        onClick={() => setOpenId(isOpen ? null : q.id)}
                      >
                        {q.displayOrder}. {q.title}
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleBookmark(q)}
                          aria-label={q.bookmarked ? 'Remove from revision' : 'Add to revision'}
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
                          onClick={() => setOpenId(isOpen ? null : q.id)}
                          aria-label="Toggle details"
                          className="p-1 text-(--mute) hover:text-(--ink)"
                        >
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="bg-(--bg-secondary)/25">
                        <td colSpan={5} className="px-6 py-4 space-y-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-(--ink)">SQL Query &amp; Explanation</span>
                            {q.editorial && (
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(q.editorial);
                                  addToast('SQL copied to clipboard', 'success');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-(--line) bg-(--panel) px-2.5 py-1 text-[11px] font-medium text-(--ink) hover:border-(--pri)"
                              >
                                <Copy className="h-3 w-3" />
                                Copy SQL
                              </button>
                            )}
                          </div>
                          {q.editorial ? (
                            <pre className="rounded-lg border border-(--line) bg-(--bg) p-3 overflow-x-auto text-xs text-(--ink)">
                              <code>{q.editorial}</code>
                            </pre>
                          ) : (
                            <p className="text-(--mute)">
                              SQL solution will be added by Admin soon.
                            </p>
                          )}
                          {q.explanation && <p className="text-(--mute)">{q.explanation}</p>}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
