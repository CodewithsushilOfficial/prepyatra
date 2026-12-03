'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminInterviewTechDetailPage({ params }) {
  const { id } = use(params);
  const [tech, setTech] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingTech, setEditingTech] = useState(false);
  const [techForm, setTechForm] = useState({ name: '', groupName: 'Core Subjects', description: '' });
  const [qModal, setQModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  async function loadTech() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/interview-categories/${id}`);
      const json = await res.json();
      if (json.category) {
        setTech(json.category);
        setTechForm({
          name: json.category.name || '',
          groupName: json.category.groupName || 'Core Subjects',
          description: json.category.description || '',
        });
      }
    } catch {
      addToast('Failed to load technology', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTech();
  }, [id]);

  const filteredQuestions = useMemo(() => {
    const qs = tech?.questions || [];
    const q = search.trim().toLowerCase();
    if (!q) return qs;
    return qs.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        (item.topic && item.topic.toLowerCase().includes(q))
    );
  }, [tech, search]);

  async function saveTech(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/interview-categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(techForm),
      });
      if (!res.ok) throw new Error();
      addToast('Technology updated', 'success');
      setEditingTech(false);
      loadTech();
    } catch {
      addToast('Failed to update technology', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function saveQuestion(e) {
    e.preventDefault();
    if (!qModal) return;
    setSaving(true);
    try {
      const isEdit = !!qModal.id;
      const res = await fetch(`/api/admin/interview-categories/${id}`, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEdit
            ? {
                questionId: qModal.id,
                question: qModal.question,
                answer: qModal.answer,
                topic: qModal.topic,
                difficulty: qModal.difficulty,
              }
            : qModal
        ),
      });
      if (!res.ok) throw new Error();
      addToast(isEdit ? 'Question updated' : 'Question added', 'success');
      setQModal(null);
      loadTech();
    } catch {
      addToast('Failed to save question', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function deleteQuestion(questionId) {
    if (!confirm('Delete this question?')) return;
    try {
      const res = await fetch(`/api/admin/interview-categories/${id}?questionId=${encodeURIComponent(questionId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      addToast('Question deleted', 'success');
      loadTech();
    } catch {
      addToast('Failed to delete question', 'error');
    }
  }

  if (loading) return <div className="p-6 text-sm text-(--mute)">Loading...</div>;
  if (!tech) return <div className="p-6 text-sm text-(--mute)">Technology not found.</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/resources/interview-questions" className="inline-flex items-center gap-1.5 text-xs text-(--pri-t) hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Most Asked Questions
      </Link>

      <div className="rounded-xl border border-(--line) bg-(--panel) p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-(--pri-t)">{tech.groupName}</span>
          <h1 className="font-display text-2xl font-extrabold text-(--ink) mt-1">{tech.name}</h1>
          {tech.description && <p className="text-sm text-(--mute) mt-1">{tech.description}</p>}
          <p className="text-xs text-(--mute) mt-2">{tech.questions?.length || 0} Questions</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setEditingTech(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-(--line) bg-(--bg-secondary) text-(--ink) hover:border-(--pri)"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Technology
          </button>
          <button
            type="button"
            onClick={() => setQModal({ question: '', answer: '', topic: 'General', difficulty: 'MEDIUM' })}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Question
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search questions or topics..."
          className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
        />
      </div>

      <div className="space-y-2.5">
        {filteredQuestions.map((q, idx) => (
          <div key={q.id} className="rounded-xl border border-(--line) bg-(--panel) p-4 flex items-start justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-(--mute)">#{idx + 1}</span>
                <span className="px-2 py-0.5 rounded text-[11px] bg-(--bg-secondary) border border-(--line) text-(--mute)">
                  {q.topic || 'General'}
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-(--pri)/15 text-(--pri-t)">
                  {q.difficulty}
                </span>
              </div>
              <h3 className="font-display text-sm font-semibold text-(--ink)">{q.question}</h3>
              {q.answer && <p className="text-xs text-(--mute) line-clamp-2">{q.answer}</p>}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setQModal({ ...q })}
                className="p-2 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink) hover:border-(--pri)"
                title="Edit Question"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => deleteQuestion(q.id)}
                className="p-2 rounded-lg border border-(--line) text-rose-400 hover:border-rose-400"
                title="Delete Question"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingTech && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={saveTech} className="w-full max-w-lg rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">Edit Technology</h2>
              <button type="button" onClick={() => setEditingTech(false)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input
              required
              value={techForm.name}
              onChange={(e) => setTechForm({ ...techForm, name: e.target.value })}
              placeholder="Technology Name"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <select
              value={techForm.groupName}
              onChange={(e) => setTechForm({ ...techForm, groupName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            >
              <option value="Core Subjects">Core Subjects</option>
              <option value="Web Development">Web Development</option>
              <option value="Programming Languages">Programming Languages</option>
              <option value="Mobile Development">Mobile Development</option>
              <option value="DevOps">DevOps</option>
              <option value="Databases">Databases</option>
            </select>
            <textarea
              rows={3}
              value={techForm.description}
              onChange={(e) => setTechForm({ ...techForm, description: e.target.value })}
              placeholder="Description"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingTech(false)} className="px-4 py-2 text-xs rounded-lg border border-(--line) text-(--mute)">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold rounded-lg bg-(--pri) text-black">Save</button>
            </div>
          </form>
        </div>
      )}

      {qModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={saveQuestion} className="w-full max-w-2xl rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">{qModal.id ? 'Edit Question' : 'Add Question'}</h2>
              <button type="button" onClick={() => setQModal(null)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input
              required
              value={qModal.question}
              onChange={(e) => setQModal({ ...qModal, question: e.target.value })}
              placeholder="Question"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={qModal.topic || ''}
                onChange={(e) => setQModal({ ...qModal, topic: e.target.value })}
                placeholder="Topic"
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
              />
              <select
                value={qModal.difficulty || 'MEDIUM'}
                onChange={(e) => setQModal({ ...qModal, difficulty: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
            <textarea
              rows={6}
              required
              value={qModal.answer}
              onChange={(e) => setQModal({ ...qModal, answer: e.target.value })}
              placeholder="Detailed Answer"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setQModal(null)} className="px-4 py-2 text-xs rounded-lg border border-(--line) text-(--mute)">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold rounded-lg bg-(--pri) text-black">Save Question</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
