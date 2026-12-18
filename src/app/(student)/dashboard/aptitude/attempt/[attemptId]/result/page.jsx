'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BookOpen, RotateCcw, Share2, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';

export default function AptitudeResultPage() {
  const { attemptId } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewFilter, setReviewFilter] = useState('none'); // 'none' | 'all' | 'wrong'

  useEffect(() => {
    fetch(`/api/aptitude/attempts/${attemptId}/result`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [attemptId]);

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading result...</div>;
  }

  if (!data?.result) {
    return <div className="p-8 text-center text-muted-foreground">Result not found.</div>;
  }

  const { result, test, review } = data;
  const mins = Math.floor(result.timeTakenSeconds / 60);
  const secs = result.timeTakenSeconds % 60;
  const breakdown = result.breakdownJson || {};

  const filteredReview =
    reviewFilter === 'wrong'
      ? review.filter((r) => r.status !== 'CORRECT')
      : reviewFilter === 'all'
      ? review
      : [];

  async function handleRetake() {
    const res = await fetch(`/api/aptitude/tests/${test.id}/start`, { method: 'POST' });
    const d = await res.json();
    if (res.ok && d.attemptId) {
      router.push(`/dashboard/aptitude/${test.topic.slug}/${test.slug}/attempt?attemptId=${d.attemptId}`);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href={`/dashboard/aptitude/${test.topic.slug}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to {test.topic.name} Tests
        </Link>
        <button
          onClick={() => navigator.clipboard?.writeText(window.location.href)}
          className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-muted/40"
        >
          <Share2 className="w-3.5 h-3.5" /> Share Result
        </button>
      </div>

      {/* Summary Card */}
      <div className="rounded-[15px] border border-[#252525] bg-[#101010] text-[#F5F5F5] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#252525]">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-[#A1A1AA] uppercase">Test Completed</div>
            <h1 className="text-2xl font-bold mt-1 text-[#F5F5F5]">{test.topic.name} — {test.title}</h1>
            <p className="text-xs text-[#A1A1AA] mt-1">Practice makes perfect! Here is your performance summary.</p>
          </div>
          <div className="flex items-center gap-6 px-5 py-3 rounded-xl border border-[#252525] bg-[#080808]">
            <div>
              <div className="text-[10px] uppercase text-[#A1A1AA]">Final Score</div>
              <div className="text-2xl font-bold text-[#F5F5F5]">{result.score} <span className="text-sm font-normal text-[#71717A]">/ {result.maxMarks}</span></div>
            </div>
            <div className="h-8 w-px bg-[#252525]" />
            <div>
              <div className="text-[10px] uppercase text-[#A1A1AA]">Accuracy</div>
              <div className="text-2xl font-bold text-orange-500">{result.accuracy}%</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-4 rounded-xl border border-[#252525] bg-[#080808]">
            <div className="text-2xl font-bold text-emerald-500">{result.correctCount}</div>
            <div className="text-xs text-[#A1A1AA] mt-1">Correct</div>
          </div>
          <div className="p-4 rounded-xl border border-[#252525] bg-[#080808]">
            <div className="text-2xl font-bold text-red-500">{result.wrongCount}</div>
            <div className="text-xs text-[#A1A1AA] mt-1">Wrong</div>
          </div>
          <div className="p-4 rounded-xl border border-[#252525] bg-[#080808]">
            <div className="text-2xl font-bold text-[#F5F5F5]">{result.skippedCount}</div>
            <div className="text-xs text-[#A1A1AA] mt-1">Skipped</div>
          </div>
          <div className="p-4 rounded-xl border border-[#252525] bg-[#080808]">
            <div className="text-2xl font-bold text-[#F5F5F5]">{mins}m {secs}s</div>
            <div className="text-xs text-[#A1A1AA] mt-1">Time Taken</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-[11px] font-semibold tracking-wider text-[#A1A1AA] uppercase">Difficulty Breakdown</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {['EASY', 'MEDIUM', 'HARD'].map((d) => {
              const b = breakdown[d] || { total: 0, correct: 0, marks: 0, marksPerQ: 1 };
              return (
                <div key={d} className="p-4 rounded-xl border border-[#252525] bg-[#080808] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2 py-0.5 rounded font-medium ${
                      d === 'EASY' ? 'bg-emerald-500/15 text-emerald-500' :
                      d === 'HARD' ? 'bg-red-500/15 text-red-500' :
                      'bg-amber-500/15 text-amber-500'
                    }`}>
                      {d === 'EASY' ? 'Easy' : d === 'HARD' ? 'Hard' : 'Medium'}
                    </span>
                    <span className="text-muted-foreground">{b.marksPerQ} mark / Q</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-bold">{b.correct} / {b.total}</span>
                    <span className="text-xs font-semibold text-emerald-500">+{b.marks} marks</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t">
          <button
            onClick={() => setReviewFilter(reviewFilter === 'all' ? 'none' : 'all')}
            className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium inline-flex items-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" /> Review All Answers
          </button>
          <button
            onClick={() => setReviewFilter(reviewFilter === 'wrong' ? 'none' : 'wrong')}
            className="px-4 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 hover:bg-muted/40"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Practice Wrong Questions ({result.wrongCount + result.skippedCount})
          </button>
          <button
            onClick={handleRetake}
            className="px-4 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retake Full Test
          </button>
        </div>
      </div>

      {/* Answer Review List */}
      {filteredReview.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">
            {reviewFilter === 'wrong' ? 'Wrong & Skipped Questions' : 'All Answers Review'} ({filteredReview.length})
          </h2>
          {filteredReview.map((item) => (
            <div key={item.id} className="rounded-2xl border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Question {item.number} · {item.difficulty}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1 ${
                  item.status === 'CORRECT' ? 'bg-emerald-500/15 text-emerald-500' :
                  item.status === 'WRONG' ? 'bg-red-500/15 text-red-500' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {item.status === 'CORRECT' ? <CheckCircle2 className="w-3 h-3" /> : item.status === 'WRONG' ? <XCircle className="w-3 h-3" /> : <MinusCircle className="w-3 h-3" />}
                  {item.status} (+{item.marksAwarded} marks)
                </span>
              </div>

              <p className="font-medium text-sm">{item.questionText}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {['A', 'B', 'C', 'D'].map((k) => {
                  const isCorrect = item.correctOption === k;
                  const isSelected = item.selectedOption === k;
                  return (
                    <div
                      key={k}
                      className={`p-2.5 rounded-lg border ${
                        isCorrect ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300' :
                        isSelected ? 'border-red-500 bg-red-500/10 text-red-300' :
                        'bg-background/40 text-muted-foreground'
                      }`}
                    >
                      <strong className="mr-1.5">{k}.</strong> {item[`option${k}`]}
                    </div>
                  );
                })}
              </div>

              {item.explanation && (
                <div className="p-3 rounded-xl bg-muted/40 border text-xs text-muted-foreground">
                  <strong className="text-foreground">Explanation:</strong> {item.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
