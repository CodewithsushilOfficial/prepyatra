'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Check, Bookmark, ExternalLink, RotateCcw, ChevronDown } from 'lucide-react';

export default function StudentSheetDetailPage({ params }) {
  const { slug } = use(params);
  const [sheet, setSheet] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [bookmarkSet, setBookmarkSet] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/sheets/${slug}`)
      .then((res) => res.json())
      .then((json) => {
        setSheet(json.sheet || null);
        setProgressMap(json.progressMap || {});
        setBookmarkSet(json.bookmarkSet || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  async function toggleStatus(questionId, nextStatus) {
    setProgressMap((prev) => ({ ...prev, [questionId]: nextStatus }));
    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, status: nextStatus }),
    });
  }

  async function toggleBookmark(questionId) {
    setBookmarkSet((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
    await fetch('/api/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId }),
    });
  }

  if (loading) {
    return <div className="h-64 rounded-xl border border-(--line) bg-(--panel) animate-pulse" />;
  }

  if (!sheet) {
    return (
      <div className="rounded-xl border border-(--line) bg-(--panel) p-8 text-center">
        <p className="text-sm text-(--mute)">Sheet not found or not published yet.</p>
      </div>
    );
  }

  const renderQuestionRow = (q) => {
    const status = progressMap[q.id] || 'NOT_STARTED';
    const isSolved = status === 'SOLVED';
    const isRevision = status === 'REVISION';
    const isBookmarked = !!bookmarkSet[q.id];

    return (
      <div
        key={q.id}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 border-t border-(--line) hover:bg-(--bg-secondary)/50 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => toggleStatus(q.id, isSolved ? 'NOT_STARTED' : 'SOLVED')}
            aria-label={`Mark ${q.title} as ${isSolved ? 'not started' : 'solved'}`}
            className={`h-5 w-5 rounded flex items-center justify-center border transition-colors shrink-0 ${
              isSolved
                ? 'bg-(--pri) border-(--pri) text-black'
                : 'border-(--line) hover:border-(--pri)'
            }`}
          >
            {isSolved && <Check className="h-3.5 w-3.5 stroke-3" />}
          </button>
          {q.leetcodeUrl || q.gfgUrl || q.articleUrl ? (
            <a
              href={q.leetcodeUrl || q.gfgUrl || q.articleUrl}
              target="_blank"
              rel="noreferrer"
              className={`text-sm font-medium truncate hover:text-(--pri) transition-colors ${
                isSolved ? 'line-through text-(--mute)' : 'text-(--ink)'
              }`}
            >
              {q.title}
            </a>
          ) : (
            <span
              className={`text-sm font-medium truncate ${
                isSolved ? 'line-through text-(--mute)' : 'text-(--ink)'
              }`}
            >
              {q.title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              q.difficulty === 'EASY'
                ? 'bg-emerald-500/15 text-emerald-400'
                : q.difficulty === 'HARD'
                ? 'bg-red-500/15 text-red-400'
                : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            {q.difficulty}
          </span>

          <button
            type="button"
            onClick={() => toggleStatus(q.id, isRevision ? 'NOT_STARTED' : 'REVISION')}
            title="Mark for Revision"
            className={`p-1.5 rounded-lg border border-(--line) ${
              isRevision ? 'text-(--sun) border-(--sun)' : 'text-(--mute)'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(q.id)}
            title="Bookmark"
            className={`p-1.5 rounded-lg border border-(--line) ${
              isBookmarked ? 'text-(--pri) border-(--pri)' : 'text-(--mute)'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
          </button>

          {(q.leetcodeUrl || q.gfgUrl || q.articleUrl) && (
            <a
              href={q.leetcodeUrl || q.gfgUrl || q.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-2.5 py-1 text-xs font-medium text-(--ink) hover:border-(--pri)"
            >
              Solve <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    );
  };

  const allQuestions = [
    ...(sheet.topics || []).flatMap((t) => [
      ...(t.questions || []),
      ...(t.subtopics || []).flatMap((s) => s.questions || []),
    ]),
    ...(sheet.sections || []).flatMap((sec) =>
      (sec.topics || []).flatMap((t) => [
        ...(t.questions || []),
        ...(t.subtopics || []).flatMap((s) => s.questions || []),
      ])
    ),
  ];
  const totalCount = allQuestions.length;
  const solvedCount = allQuestions.filter((q) => progressMap[q.id] === 'SOLVED').length;
  const progressPct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-(--mute)">
        <Link href="/dashboard" className="hover:text-(--ink) transition-colors">
          Preparation
        </Link>
        <span>&gt;</span>
        <Link href="/dashboard/dsa-sheets" className="hover:text-(--ink) transition-colors">
          DSA Sheets
        </Link>
        <span>&gt;</span>
        <span className="text-(--ink) font-medium truncate">{sheet.title}</span>
      </nav>
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-(--pri-t)">
          {sheet.category?.name}
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink) mt-1">
          {sheet.title}
        </h1>
        {(sheet.description || sheet.shortDesc) && (
          <p className="text-sm text-(--mute) mt-1.5 max-w-3xl">
            {sheet.description || sheet.shortDesc}
          </p>
        )}
        <p className="text-xs text-(--mute) mt-2">
          By {sheet.educator || 'PrepYatra'} · {totalCount} Problems
        </p>
      </div>

      <div className="inline-flex items-center gap-4 rounded-xl border border-(--line) bg-(--panel) px-5 py-3.5">
        <div className="h-11 w-11 rounded-full border-2 border-(--pri) flex items-center justify-center text-xs font-bold text-(--ink)">
          {progressPct}%
        </div>
        <div>
          <p className="text-xs font-semibold text-(--ink)">Overall Progress</p>
          <p className="text-xs text-(--mute)">
            {solvedCount}/{totalCount} completed
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {sheet.topics?.map((topic) => {
          const topicQuestions = [
            ...(topic.questions || []),
            ...(topic.subtopics || []).flatMap((s) => s.questions || []),
          ];
          const topicSolved = topicQuestions.filter((q) => progressMap[q.id] === 'SOLVED').length;
          return (
            <details
              key={topic.id}
              className="group rounded-xl border border-(--line) bg-(--panel) overflow-hidden"
            >
              <summary className="px-4 py-3.5 bg-(--bg-secondary) cursor-pointer flex items-center justify-between gap-4 list-none">
                <span className="font-display text-sm sm:text-base font-bold text-(--ink)">
                  {topic.title}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-semibold text-(--mute)">
                    {topicSolved}/{topicQuestions.length}
                  </span>
                  <div className="hidden sm:block w-24 h-1.5 rounded-full bg-(--line) overflow-hidden">
                    <div
                      className="h-full bg-(--pri) transition-all"
                      style={{
                        width: `${topicQuestions.length > 0 ? Math.round((topicSolved / topicQuestions.length) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <ChevronDown className="h-4 w-4 text-(--mute) transition-transform group-open:rotate-180" />
                </div>
              </summary>
              <div className="divide-y divide-(--line) border-t border-(--line)">
                {topic.subtopics?.map((sub) => {
                  const subSolved = (sub.questions || []).filter((q) => progressMap[q.id] === 'SOLVED').length;
                  return (
                    <details key={sub.id} className="group/sub bg-(--panel)">
                      <summary className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-(--ink) bg-(--bg)/40 cursor-pointer flex items-center justify-between list-none">
                        <span>{sub.title}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs text-(--mute)">
                            {subSolved}/{(sub.questions || []).length}
                          </span>
                          <ChevronDown className="h-3.5 w-3.5 text-(--mute) transition-transform group-open/sub:rotate-180" />
                        </div>
                      </summary>
                      <div>{sub.questions?.map(renderQuestionRow)}</div>
                    </details>
                  );
                })}
                {topic.questions?.map(renderQuestionRow)}
              </div>
            </details>
          );
        })}

        {sheet.sections?.map((sec) => (
          <div key={sec.id} className="rounded-xl border border-(--line) bg-(--panel) overflow-hidden">
            <div className="px-4 py-3 bg-(--bg-secondary) border-b border-(--line)">
              <h2 className="font-display text-base font-bold text-(--ink)">{sec.title}</h2>
            </div>
            {sec.topics?.map((topic) => (
              <div key={topic.id}>
                <div className="px-4 py-2.5 bg-(--panel)">
                  <h3 className="text-sm font-semibold text-(--pri-t)">{topic.title}</h3>
                </div>
                {topic.subtopics?.map((sub) => (
                  <div key={sub.id}>
                    <div className="px-4 py-1.5 text-xs font-medium text-(--mute) bg-(--bg)/40">
                      {sub.title}
                    </div>
                    {sub.questions?.map(renderQuestionRow)}
                  </div>
                ))}
                {topic.questions?.map(renderQuestionRow)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
