'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminRoleDetailPage({ params }) {
  const { id } = use(params);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingRole, setEditingRole] = useState(false);
  const [roleForm, setRoleForm] = useState({ name: '', category: 'Development', description: '', status: 'PUBLISHED' });
  const [qModal, setQModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  async function loadRole() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/roles/${id}`);
      const json = await res.json();
      if (json.role) {
        setRole(json.role);
        setRoleForm({
          name: json.role.name || '',
          category: json.role.category || 'Development',
          description: json.role.description || '',
          status: json.role.status || 'PUBLISHED',
        });
      }
    } catch {
      addToast('Failed to load role', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRole();
  }, [id]);

  const filteredQuestions = useMemo(() => {
    const qs = role?.questions || [];
    const q = search.trim().toLowerCase();
    if (!q) return qs;
    return qs.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.topic && item.topic.toLowerCase().includes(q))
    );
  }, [role, search]);

  async function saveRole(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/roles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roleForm),
      });
      if (!res.ok) throw new Error();
      addToast('Role updated', 'success');
      setEditingRole(false);
      loadRole();
    } catch {
      addToast('Failed to update role', 'error');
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
      const res = await fetch(`/api/admin/roles/${id}`, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          isEdit
            ? {
                questionId: qModal.id,
                title: qModal.title,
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
      loadRole();
    } catch {
      addToast('Failed to save question', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function deleteQuestion(questionId) {
    if (!confirm('Delete this question?')) return;
    try {
      const res = await fetch(`/api/admin/roles/${id}?questionId=${encodeURIComponent(questionId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      addToast('Question deleted', 'success');
      loadRole();
    } catch {
      addToast('Failed to delete question', 'error');
    }
  }

  if (loading) return <div className="p-6 text-sm text-(--mute)">Loading role...</div>;
  if (!role) return <div className="p-6 text-sm text-(--mute)">Role not found.</div>;

  return (
    <div className="space-y-6">
      <Link href="/admin/resources/roles" className="inline-flex items-center gap-1.5 text-xs text-(--pri-t) hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Role Wise
      </Link>

      <div className="rounded-xl border border-(--line) bg-(--panel) p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-(--pri-t)">{role.category}</span>
          <h1 className="font-display text-2xl font-extrabold text-(--ink) mt-1">{role.name}</h1>
          {role.description && <p className="text-sm text-(--mute) mt-1">{role.description}</p>}
          <p className="text-xs text-(--mute) mt-2">{role.questions?.length || 0} Questions</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setEditingRole(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-(--line) bg-(--bg-secondary) text-(--ink) hover:border-(--pri)"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Role
          </button>
          <button
            type="button"
            onClick={() => setQModal({ title: '', answer: '', topic: 'General', difficulty: 'Medium' })}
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
              <h3 className="font-display text-sm font-semibold text-(--ink)">{q.title}</h3>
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

      {editingRole && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={saveRole} className="w-full max-w-lg rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">Edit Role</h2>
              <button type="button" onClick={() => setEditingRole(false)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input
              required
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              placeholder="Role Name"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <select
              value={roleForm.category}
              onChange={(e) => setRoleForm({ ...roleForm, category: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            >
              <option value="Development">Development</option>
              <option value="Data & AI">Data &amp; AI</option>
              <option value="DevOps & Cloud">DevOps &amp; Cloud</option>
              <option value="Security & QA">Security &amp; QA</option>
            </select>
            <textarea
              rows={3}
              value={roleForm.description}
              onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
              placeholder="Description"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingRole(false)} className="px-4 py-2 text-xs rounded-lg border border-(--line) text-(--mute)">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold rounded-lg bg-(--pri) text-black">Save Role</button>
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
              value={qModal.title}
              onChange={(e) => setQModal({ ...qModal, title: e.target.value })}
              placeholder="Question Title"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={qModal.topic || ''}
                onChange={(e) => setQModal({ ...qModal, topic: e.target.value })}
                placeholder="Topic (e.g. JavaScript Core)"
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
              />
              <select
                value={qModal.difficulty || 'Medium'}
                onChange={(e) => setQModal({ ...qModal, difficulty: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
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
