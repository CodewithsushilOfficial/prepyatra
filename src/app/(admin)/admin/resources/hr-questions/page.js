'use client';

import { useEffect, useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X, MessageSquare } from 'lucide-react';
import { PageHeader, Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminHrQuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  function load() {
    setLoading(true);
    fetch('/api/admin/modules/hr-questions')
      .then((res) => res.json())
      .then((json) => {
        const items = (json.items || []).sort((a, b) => (a.tips || '').localeCompare(b.tips || ''));
        setQuestions(items);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return questions.filter((item) => {
      const matchesFilter = filter === 'All' || item.category === filter;
      const matchesSearch = !q || item.question.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [questions, search, filter]);

  async function handleSave(e) {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const isEdit = !!modal.id;
      const res = await fetch('/api/admin/modules/hr-questions', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEdit ? { id: modal.id } : {}),
          question: modal.question,
          suggestedAnswer: modal.suggestedAnswer,
          category: modal.category || 'Medium',
          tips: modal.tips || '',
          status: modal.status || 'PUBLISHED',
        }),
      });
      if (!res.ok) throw new Error();
      addToast(isEdit ? 'Question updated' : 'Question added', 'success');
      setModal(null);
      load();
    } catch {
      addToast('Failed to save question', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this HR question?')) return;
    try {
      const res = await fetch(`/api/admin/modules/hr-questions?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Question deleted', 'success');
      load();
    } catch {
      addToast('Failed to delete', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader title="HR Questions" description="Manage HR interview questions, answers, and difficulty levels." />
        <button
          type="button"
          onClick={() => setModal({ question: '', suggestedAnswer: '', category: 'Easy', status: 'PUBLISHED' })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90 shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Question
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Easy', 'Medium', 'Hard'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                filter === t
                  ? 'bg-(--pri) text-black border-(--pri)'
                  : 'bg-(--bg-secondary) text-(--mute) border-(--line)'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search HR questions..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={4} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No HR questions found" description="Add a question to get started." />
      ) : (
        <Card className="divide-y divide-(--line)">
          {filtered.map((q, idx) => (
            <div key={q.id} className="px-4 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs font-mono text-(--mute) mr-2">{idx + 1}.</span>
                <span className="font-display text-sm font-semibold text-(--ink)">{q.question}</span>
                <span className="ml-2 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-(--bg-secondary) border border-(--line) text-(--mute)">
                  {q.category}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setModal({ ...q })}
                  className="p-2 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink) hover:border-(--pri)"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(q.id)}
                  className="p-2 rounded-lg border border-(--line) text-rose-400 hover:border-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </Card>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-2xl rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">{modal.id ? 'Edit HR Question' : 'Add HR Question'}</h2>
              <button type="button" onClick={() => setModal(null)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input
              required
              value={modal.question}
              onChange={(e) => setModal({ ...modal, question: e.target.value })}
              placeholder="Question"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <select
              value={modal.category || 'Easy'}
              onChange={(e) => setModal({ ...modal, category: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <textarea
              rows={6}
              required
              value={modal.suggestedAnswer}
              onChange={(e) => setModal({ ...modal, suggestedAnswer: e.target.value })}
              placeholder="Suggested Answer"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-xs rounded-lg border border-(--line) text-(--mute)">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold rounded-lg bg-(--pri) text-black">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
