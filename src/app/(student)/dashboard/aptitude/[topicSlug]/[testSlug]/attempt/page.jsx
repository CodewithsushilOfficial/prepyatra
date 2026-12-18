'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Clock, Send, Bookmark, Lightbulb, ChevronLeft, ChevronRight, Flag, RotateCcw } from 'lucide-react';

export default function LiveExamPage() {
  const { topicSlug, testSlug } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const attemptId = searchParams.get('attemptId');

  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const autoSubmittedRef = useRef(false);

  useEffect(() => {
    if (!attemptId) return;
    fetch(`/api/aptitude/attempts/${attemptId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.attempt) {
          if (d.attempt.status !== 'IN_PROGRESS') {
            router.replace(`/dashboard/aptitude/attempt/${attemptId}/result`);
            return;
          }
          setAttempt(d.attempt);
          setQuestions(d.attempt.questions || []);
          setAnswers(d.attempt.answers || {});
          setRemaining(d.attempt.remainingSeconds || 0);
        }
      });
  }, [attemptId, router]);

  const handleSubmit = useCallback(async () => {
    if (submitting || !attemptId) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/aptitude/attempts/${attemptId}/submit`, { method: 'POST' });
      if (res.ok) {
        router.replace(`/dashboard/aptitude/attempt/${attemptId}/result`);
      }
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, router, submitting]);

  useEffect(() => {
    if (!attempt) return;
    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            handleSubmit();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, handleSubmit]);

  async function saveAnswer(questionId, patch) {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: { ...(prev[questionId] || {}), questionId, isVisited: true, ...patch },
    }));
    await fetch(`/api/aptitude/attempts/${attemptId}/answers`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, isVisited: true, ...patch }),
    });
  }

  if (!attempt || questions.length === 0) {
    return <div className="p-8 text-center text-muted-foreground">Loading examination...</div>;
  }

  const q = questions[currentIdx];
  const ans = answers[q.id] || {};
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');

  const answeredCount = questions.filter((item) => answers[item.id]?.selectedOption).length;
  const markedCount = questions.filter((item) => answers[item.id]?.isMarkedReview).length;
  const remainingCount = questions.length - answeredCount;

  const diffGroups = [
    { label: `EASY (${attempt.test.easyMarks} MARK)`, diff: 'EASY' },
    { label: `MEDIUM (${attempt.test.mediumMarks} MARKS)`, diff: 'MEDIUM' },
    { label: `HARD (${attempt.test.hardMarks} MARKS)`, diff: 'HARD' },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
    <div className="min-h-screen bg-[#090909] text-[#F5F5F5] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-20 border-b bg-card px-6 py-3 flex items-center justify-between">
      <header className="sticky top-0 z-20 border-b border-[#26282E] bg-[#0A0A0A] px-6 py-3 flex items-center justify-between">
        <div className="text-sm font-medium">
          <span className="text-muted-foreground">{attempt.test.topic.name} / </span>
          <span className="font-semibold">{attempt.test.title}</span>
          <span className="text-[#A1A1AA]">{attempt.test.topic.name} / </span>
          <span className="font-semibold text-[#F5F5F5]">{attempt.test.title}</span>
        </div>

        <div className={`px-4 py-1.5 rounded-lg border font-mono text-sm font-semibold flex items-center gap-2 ${remaining < 120 ? 'border-red-500 text-red-500' : ''}`}>
          <Clock className="w-4 h-4" />
          {mins} : {secs}
        <div className={`px-4 py-1.5 rounded-lg border font-mono text-sm font-semibold flex items-center gap-2 ${remaining < 120 ? 'border-red-500 text-red-500 bg-red-500/10' : 'border-[#26282E] bg-[#16171B] text-[#F5F5F5]'}`}>
          <Clock className="w-4 h-4 text-[#A1A1AA]" />
          {mins}:{secs}
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium inline-flex items-center gap-1.5"
          className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
        >
          <Send className="w-3.5 h-3.5" /> Submit
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="flex-1 max-w-[1320px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Area */}
        <div className="lg:col-span-8 rounded-2xl border bg-card p-6 flex flex-col justify-between gap-6">
        <div className="lg:col-span-8 rounded-[15px] border border-[#26282E] bg-[#101010] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-medium text-muted-foreground">Question {currentIdx + 1}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  q.difficulty === 'EASY' ? 'bg-emerald-500/15 text-emerald-500' :
                  q.difficulty === 'HARD' ? 'bg-red-500/15 text-red-500' :
                  'bg-amber-500/15 text-amber-500'
                }`}>
                  {q.difficulty === 'EASY' ? 'Easy' : q.difficulty === 'HARD' ? 'Hard' : 'Medium'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => saveAnswer(q.id, { isMarkedReview: !ans.isMarkedReview })}
                  className={`p-2 rounded-lg border text-xs ${ans.isMarkedReview ? 'border-purple-500 text-purple-400 bg-purple-500/10' : 'text-muted-foreground hover:text-foreground'}`}
                  title="Mark for Review"
                >
                  <Flag className="w-4 h-4" />
                </button>
                {q.hint && (
                  <button
                    onClick={() => setShowHint((v) => !v)}
                    className={`p-2 rounded-lg border text-xs ${showHint ? 'border-amber-500 text-amber-400 bg-amber-500/10' : 'text-muted-foreground hover:text-foreground'}`}
                    title="Show Hint"
                  >
                    <Lightbulb className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <h2 className="text-lg font-semibold leading-relaxed">{q.questionText}</h2>

            {q.codeSnippet && (
              <pre className="p-4 rounded-xl bg-muted/50 border text-xs overflow-x-auto font-mono">{q.codeSnippet}</pre>
            )}

            {showHint && q.hint && (
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200">
                <strong>Hint:</strong> {q.hint}
              </div>
            )}

            <div className="space-y-3 pt-2">
              {['A', 'B', 'C', 'D'].map((optKey) => {
                const text = q[`option${optKey}`];
                const selected = ans.selectedOption === optKey;
                return (
                  <button
                    key={optKey}
                    onClick={() => saveAnswer(q.id, { selectedOption: optKey })}
                    className={`w-full text-left p-4 rounded-xl border transition flex items-center gap-3 ${
                      selected
                        ? 'border-orange-500 bg-orange-500/10 text-foreground'
                        : 'hover:border-muted-foreground/40 bg-background/40'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${selected ? 'border-orange-500' : 'border-muted-foreground/50'}`}>
                      {selected && <span className="w-2 h-2 rounded-full bg-orange-500" />}
                    </span>
                    <span className="text-sm">{text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setShowHint(false); setCurrentIdx((i) => Math.max(0, i - 1)); }}
                disabled={currentIdx === 0}
                className="px-3.5 py-2 rounded-lg border text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <button
                onClick={() => { setShowHint(false); setCurrentIdx((i) => Math.min(questions.length - 1, i + 1)); }}
                disabled={currentIdx === questions.length - 1}
                className="px-3.5 py-2 rounded-lg border text-xs font-medium disabled:opacity-40 inline-flex items-center gap-1"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {ans.selectedOption && (
              <button
                onClick={() => saveAnswer(q.id, { selectedOption: null })}
                className="px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Clear Response
              </button>
            )}
          </div>
        </div>

        {/* Question Palette */}
        <aside className="lg:col-span-4 rounded-2xl border bg-card p-5 space-y-5 h-fit">
        <aside className="lg:col-span-4 rounded-[15px] border border-[#26282E] bg-[#101010] p-5 space-y-5 h-fit">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Question Palette</h3>
            <span className="text-xs text-muted-foreground">1–{questions.length}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl border bg-background/40">
              <div className="text-base font-bold">{answeredCount}</div>
              <div className="text-[11px] text-muted-foreground">Answered</div>
            </div>
            <div className="p-2.5 rounded-xl border bg-background/40">
              <div className="text-base font-bold">{remainingCount}</div>
              <div className="text-[11px] text-muted-foreground">Remaining</div>
            </div>
            <div className="p-2.5 rounded-xl border border-purple-500/30 bg-purple-500/10">
              <div className="text-base font-bold text-purple-400">{markedCount}</div>
              <div className="text-[11px] text-purple-300">Marked</div>
            </div>
          </div>

          {diffGroups.map((g) => {
            const items = questions
              .map((item, idx) => ({ item, idx }))
              .filter(({ item }) => item.difficulty === g.diff);
            if (items.length === 0) return null;
            return (
              <div key={g.diff} className="space-y-2">
                <div className="text-[11px] font-semibold text-muted-foreground tracking-wider">{g.label}</div>
                <div className="grid grid-cols-5 gap-2">
                  {items.map(({ item, idx }) => {
                    const a = answers[item.id];
                    const isCurrent = idx === currentIdx;
                    const isAnswered = Boolean(a?.selectedOption);
                    const isMarked = Boolean(a?.isMarkedReview);
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setShowHint(false); setCurrentIdx(idx); }}
                        className={`h-9 rounded-lg border text-xs font-semibold transition ${
                          isCurrent
                            ? 'border-orange-500 bg-orange-500/20 text-orange-400'
                            : isMarked
                            ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                            : isAnswered
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                            : 'bg-background/40 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl border bg-card p-6 space-y-4">
            <h3 className="text-lg font-bold">Submit Examination?</h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-3 rounded-xl border">
                <div className="text-lg font-bold text-emerald-500">{answeredCount}</div>
                <div className="text-muted-foreground">Answered</div>
              </div>
              <div className="p-3 rounded-xl border">
                <div className="text-lg font-bold text-amber-500">{remainingCount}</div>
                <div className="text-muted-foreground">Unanswered</div>
              </div>
              <div className="p-3 rounded-xl border">
                <div className="text-lg font-bold text-purple-400">{markedCount}</div>
                <div className="text-muted-foreground">Marked</div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Once submitted, you cannot change your answers.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowSubmitModal(false)} className="px-4 py-2 rounded-lg border text-xs font-medium">
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
