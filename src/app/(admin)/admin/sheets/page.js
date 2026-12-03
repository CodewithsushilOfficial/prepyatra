'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, CheckCircle2, EyeOff, FileSpreadsheet, Pencil, X } from 'lucide-react';
import { generateSlug } from '@/lib/utils/slug';

export default function AdminSheetsPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [sheets, setSheets] = useState([]);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [educator, setEducator] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [status, setStatus] = useState('PUBLISHED');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingSheet, setEditingSheet] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [toast, setToast] = useState(null);

  function showToast(type, text) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  }

  async function loadData() {
    setLoading(true);
    const qs = typeof window !== 'undefined' ? window.location.search : '';
    const [catRes, sheetRes] = await Promise.all([
      fetch('/api/admin/categories'),
      fetch(`/api/admin/sheets${qs}`),
    ]);
    const catJson = await catRes.json();
    const sheetJson = await sheetRes.json();
    setCategories(catJson.categories || []);
    setSheets(sheetJson.sheets || []);
    if (!categoryId && catJson.categories?.[0]?.id) {
      setCategoryId(catJson.categories[0].id);
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetch('/api/admin/categories'), fetch('/api/admin/sheets')])
      .then(async ([catRes, sheetRes]) => {
        const catJson = await catRes.json();
        const sheetJson = await sheetRes.json();
        if (active) {
          setCategories(catJson.categories || []);
          setSheets(sheetJson.sheets || []);
          if (catJson.categories?.[0]?.id) {
            setCategoryId(catJson.categories[0].id);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateSheet(e) {
    e.preventDefault();
    if (!title.trim() || !educator.trim() || !categoryId) return;
    setCreating(true);
    const res = await fetch('/api/admin/sheets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title.trim(),
        categoryId,
        educator: educator.trim(),
        thumbnailUrl: thumbnailUrl.trim() || null,
        shortDesc: shortDesc.trim() || null,
        status,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setCreating(false);
    if (res.ok && data.sheet?.id) {
      router.push(`/admin/sheets/${data.sheet.id}`);
    } else if (res.ok) {
      setTitle('');
      setEducator('');
      setThumbnailUrl('');
      setShortDesc('');
      loadData();
    }
  }

  async function togglePublish(sheet) {
    const nextStatus = sheet.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await fetch('/api/admin/sheets', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: sheet.id, status: nextStatus }),
    });
    loadData();
  }

  async function deleteSheet(id) {
    if (!confirm('Delete this sheet and all its questions?')) return;
    await fetch(`/api/admin/sheets?id=${id}`, { method: 'DELETE' });
    loadData();
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingSheet) return;
    setSavingEdit(true);
    const res = await fetch(`/api/admin/sheets/${editingSheet.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editingSheet.title,
        educator: editingSheet.educator,
        thumbnailUrl: editingSheet.thumbnailUrl || null,
        shortDesc: editingSheet.shortDesc || null,
        status: editingSheet.status,
      }),
    });
    setSavingEdit(false);
    if (res.ok) {
      setEditingSheet(null);
      showToast('success', 'Sheet updated successfully!');
      loadData();
    } else {
      const err = await res.json().catch(() => ({}));
      showToast('error', err.error || 'Failed to update sheet.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">DSA Sheets Management</h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          Create, publish, and organize preparation sheets.
        </p>
      </div>

      {toast && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            toast.type === 'success'
              ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E]'
              : 'border-red-500/40 bg-red-500/10 text-red-400'
          }`}
        >
          {toast.text}
        </div>
      )}

      <form
        onSubmit={handleCreateSheet}
        className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5 space-y-4"
      >
        <h2 className="text-sm font-bold text-white">Create New DSA Sheet</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Sheet Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Striver's A2Z DSA Sheet"
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
            {title.trim() && (
              <p className="text-[10px] text-[#A1A1AA] mt-1 truncate">
                URL: <span className="text-[#22C55E]">/dashboard/dsa-sheets/{generateSlug(title)}</span>
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Educator Name *</label>
            <input
              type="text"
              required
              value={educator}
              onChange={(e) => setEducator(e.target.value)}
              placeholder="Striver (TakeUForward)"
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Image URL (Optional)</label>
            <input
              type="url"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://example.com/thumb.jpg"
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Description (Optional)</label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              placeholder="Complete DSA roadmap for students..."
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
          <div className="w-full sm:w-36">
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            >
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-4 py-2 text-xs font-semibold shrink-0 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            {creating ? 'Creating...' : 'Create Sheet'}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 rounded-xl border border-[#27272A] bg-[#0D0D0D]" />
          ))}
        </div>
      ) : sheets.length === 0 ? (
        <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-10 text-center">
          <p className="text-sm font-medium text-white">No sheets created yet</p>
          <p className="text-xs text-[#A1A1AA] mt-1">Use the form above to create your first DSA sheet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {sheets.map((sheet) => (
            <div
              key={sheet.id}
              onClick={() => router.push(`/admin/sheets/${sheet.id}`)}
              className="group cursor-pointer rounded-xl border border-[#27272A] bg-[#0D0D0D] overflow-hidden flex flex-col justify-between hover:border-[#22C55E]/70 transition-all"
            >
              <div>
                <div className="relative aspect-video w-full bg-[#111111] border-b border-[#27272A] overflow-hidden flex items-center justify-center">
                  {sheet.thumbnailUrl ? (
                    <img
                      src={sheet.thumbnailUrl}
                      alt={sheet.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <FileSpreadsheet className="h-8 w-8 text-[#22C55E]" />
                  )}
                  <span
                    className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-semibold backdrop-blur-sm ${
                      sheet.status === 'PUBLISHED'
                        ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30'
                        : 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30'
                    }`}
                  >
                    {sheet.status}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-sm font-bold text-white group-hover:text-[#22C55E] transition-colors truncate">
                    {sheet.title}
                  </h3>
                  <p className="text-[11px] text-[#A1A1AA] mt-0.5 truncate">
                    By {sheet.educator || 'PrepYatra'}
                  </p>
                  {sheet.shortDesc && (
                    <p className="text-xs text-[#A1A1AA] mt-2 line-clamp-2">{sheet.shortDesc}</p>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#27272A] flex items-center justify-between">
                <span className="text-xs text-[#A1A1AA]">
                  {sheet._count?.topics ?? 0} Topics · {sheet._count?.questions ?? 0} Questions
                </span>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setEditingSheet({ ...sheet })}
                    className="p-1.5 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46]"
                    title="Edit Sheet"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublish(sheet)}
                    className="p-1.5 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-white hover:border-[#3F3F46]"
                    title={sheet.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                  >
                    {sheet.status === 'PUBLISHED' ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSheet(sheet.id)}
                    className="p-1.5 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-red-400 hover:border-red-500/40"
                    title="Delete Sheet"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#27272A] bg-[#111111] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">Edit DSA Sheet</h2>
              <button
                type="button"
                onClick={() => setEditingSheet(null)}
                className="p-1 rounded-lg text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Sheet Title *</label>
                <input
                  type="text"
                  required
                  value={editingSheet.title || ''}
                  onChange={(e) => setEditingSheet({ ...editingSheet, title: e.target.value })}
                  className="w-full rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Educator *</label>
                <input
                  type="text"
                  required
                  value={editingSheet.educator || ''}
                  onChange={(e) => setEditingSheet({ ...editingSheet, educator: e.target.value })}
                  className="w-full rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Image URL</label>
                <input
                  type="url"
                  value={editingSheet.thumbnailUrl || ''}
                  onChange={(e) => setEditingSheet({ ...editingSheet, thumbnailUrl: e.target.value })}
                  className="w-full rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingSheet.shortDesc || ''}
                  onChange={(e) => setEditingSheet({ ...editingSheet, shortDesc: e.target.value })}
                  className="w-full rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSheet(null)}
                  className="rounded-lg border border-[#27272A] px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
