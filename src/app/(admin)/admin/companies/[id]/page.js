'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Pencil, Trash2, Search, X, ExternalLink } from 'lucide-react';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminCompanyDetailPage({ params }) {
  const { id } = use(params);
  const [company, setCompany] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [editingCompany, setEditingCompany] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/companies/${id}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load');
      setCompany(json.company);
      setQuestions(json.questions || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  const filtered = useMemo(() => {
    if (!search.trim()) return questions;
    const s = search.trim().toLowerCase();
    return questions.filter(
      (q) =>
        q.title.toLowerCase().includes(s) ||
        (q.topic?.title || '').toLowerCase().includes(s)
    );
  }, [questions, search]);

  async function handleSaveQuestion(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/questions/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editing.title,
          difficulty: editing.difficulty,
          status: editing.status,
          leetcodeUrl: editing.leetcodeUrl || null,
          gfgUrl: editing.gfgUrl || null,
          youtubeUrl: editing.youtubeUrl || null,
          displayOrder: Number(editing.displayOrder) || 0,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || 'Failed to update question');
      }
      addToast('Question updated', 'success');
      setEditing(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveCompany(e) {
    e.preventDefault();
    if (!editingCompany) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/companies/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingCompany),
      });
      if (!res.ok) throw new Error('Failed to update company');
      addToast('Company details updated', 'success');
      setEditingCompany(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveQuestion(q) {
    if (!confirm(`Remove "${q.title}" from ${company?.name}?`)) return;
    try {
      const res = await fetch(
        `/api/admin/companies/${id}?questionId=${encodeURIComponent(q.id)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('Failed to remove question');
      addToast('Question removed from company', 'success');
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  if (loading) {
    return <div className="p-6 text-sm text-(--mute)">Loading company questions...</div>;
  }

  if (!company) {
    return (
      <div className="p-6 space-y-3">
        <p className="text-sm text-(--danger)">Company not found.</p>
        <Link href="/admin/companies" className="text-xs text-(--pri-t) hover:underline">
          ← Back to Companies
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/companies"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink)"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Companies
      </Link>

      <div className="rounded-xl border border-(--line) bg-(--panel) p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt={company.name}
              className="h-11 w-11 rounded-lg object-contain bg-(--bg-secondary) p-1 border border-(--line)"
            />
          ) : (
            <div className="h-11 w-11 rounded-lg bg-(--pri)/15 flex items-center justify-center text-xs font-bold text-(--pri-t)">
              {company.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="font-display text-xl font-extrabold text-(--ink)">{company.name}</h1>
            <p className="text-xs text-(--mute)">
              {questions.length} Questions • Status: {company.status}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
            />
          </div>
          <button
            type="button"
            onClick={() => setEditingCompany({ ...company })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-(--line) bg-(--bg) px-3 py-2 text-xs font-semibold text-(--ink) hover:border-(--pri) shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Company
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-(--line) bg-(--panel) overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-(--line) text-[11px] uppercase text-(--mute)">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Topic</th>
              <th className="px-4 py-3">Difficulty</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--line)">
            {filtered.map((q) => (
              <tr key={q.id} className="hover:bg-(--bg-secondary)/30">
                <td className="px-4 py-3 text-(--mute)">{q.displayOrder}</td>
                <td className="px-4 py-3 font-semibold text-(--ink)">
                  <div className="flex items-center gap-2">
                    <span>{q.title}</span>
                    {(q.leetcodeUrl || q.gfgUrl) && (
                      <a
                        href={q.leetcodeUrl || q.gfgUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-(--mute) hover:text-(--pri-t)"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-(--mute)">{q.topic?.title || 'General'}</td>
                <td className="px-4 py-3">{q.difficulty}</td>
                <td className="px-4 py-3">{q.status}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...q })}
                      className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-2.5 py-1 text-xs text-(--ink) hover:border-(--pri)"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(q)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-(--line) bg-(--panel) p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-(--line) pb-3">
              <h2 className="font-display text-base font-bold text-(--ink)">Edit Question</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-(--mute) hover:text-(--ink)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Difficulty</label>
                  <select
                    value={editing.difficulty}
                    onChange={(e) => setEditing({ ...editing, difficulty: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-2 text-(--ink)"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-2 text-(--ink)"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Order</label>
                  <input
                    type="number"
                    value={editing.displayOrder}
                    onChange={(e) => setEditing({ ...editing, displayOrder: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-(--ink) mb-1">LeetCode URL</label>
                <input
                  type="url"
                  value={editing.leetcodeUrl || ''}
                  onChange={(e) => setEditing({ ...editing, leetcodeUrl: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>

              <div>
                <label className="block font-semibold text-(--ink) mb-1">GFG URL</label>
                <input
                  type="url"
                  value={editing.gfgUrl || ''}
                  onChange={(e) => setEditing({ ...editing, gfgUrl: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>

              <div>
                <label className="block font-semibold text-(--ink) mb-1">YouTube Solution URL</label>
                <input
                  type="url"
                  value={editing.youtubeUrl || ''}
                  onChange={(e) => setEditing({ ...editing, youtubeUrl: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-(--line) px-4 py-2 text-xs font-semibold text-(--mute)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-(--pri) px-4 py-2 text-xs font-semibold text-black disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {editingCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-(--line) bg-(--panel) p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-(--line) pb-3">
              <h2 className="font-display text-base font-bold text-(--ink)">Edit Company Details</h2>
              <button
                type="button"
                onClick={() => setEditingCompany(null)}
                className="p-1 text-(--mute) hover:text-(--ink)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCompany} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={editingCompany.name || ''}
                  onChange={(e) => setEditingCompany({ ...editingCompany, name: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Logo / Icon URL</label>
                <input
                  type="url"
                  value={editingCompany.logoUrl || ''}
                  onChange={(e) => setEditingCompany({ ...editingCompany, logoUrl: e.target.value })}
                  placeholder="https://..."
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Category</label>
                  <input
                    type="text"
                    value={editingCompany.category || ''}
                    onChange={(e) => setEditingCompany({ ...editingCompany, category: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Status</label>
                  <select
                    value={editingCompany.status || 'PUBLISHED'}
                    onChange={(e) => setEditingCompany({ ...editingCompany, status: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-2 text-(--ink)"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Description</label>
                <textarea
                  rows={4}
                  value={editingCompany.description || ''}
                  onChange={(e) => setEditingCompany({ ...editingCompany, description: e.target.value })}
                  className="w-full rounded-lg border border-(--line) bg-(--bg) p-2.5 text-(--ink)"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCompany(null)}
                  className="rounded-lg border border-(--line) px-4 py-2 font-semibold text-(--mute)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-(--pri) px-4 py-2 font-semibold text-black disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
