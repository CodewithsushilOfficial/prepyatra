'use client';

import { useEffect, useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X, FileText } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminNotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  function load() {
    setLoading(true);
    fetch('/api/admin/modules/notes')
      .then((res) => res.json())
      .then((json) => {
        setNotes(json.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(notes.map((n) => n.category).filter(Boolean));
    return ['All Categories', ...Array.from(set)];
  }, [notes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      const matchesCat = category === 'All Categories' || n.category === category;
      const matchesSearch = !q || n.title.toLowerCase().includes(q) || (n.category && n.category.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [notes, category, search]);

  async function handleSave(e) {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const isEdit = !!modal.id;
      const slug =
        modal.slug?.trim() ||
        modal.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const res = await fetch('/api/admin/modules/notes', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEdit ? { id: modal.id } : {}),
          title: modal.title,
          slug,
          category: modal.category || 'General',
          attachmentUrl: modal.attachmentUrl || '',
          content: modal.content || '',
          status: 'PUBLISHED',
        }),
      });
      if (!res.ok) throw new Error();
      addToast(isEdit ? 'Note updated' : 'Note added', 'success');
      setModal(null);
      load();
    } catch {
      addToast('Failed to save note', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this note?')) return;
    try {
      const res = await fetch(`/api/admin/modules/notes?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Note deleted', 'success');
      load();
    } catch {
      addToast('Failed to delete', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader title="Cool Notes" description="Manage study notes, thumbnails, and Google Drive PDF links." />
        <button
          type="button"
          onClick={() => setModal({ title: '', category: 'SQL', attachmentUrl: '', content: '' })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90 shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Note
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink)"
        >
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileText} title="No notes found" description="Add a note to get started." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((n) => {
            const hasThumb = n.content && n.content.startsWith('http');
            return (
              <div key={n.id} className="rounded-xl overflow-hidden border border-(--line) bg-(--panel) flex flex-col">
                <div className="relative aspect-[4/3] bg-(--bg-secondary) flex items-center justify-center">
                  {hasThumb ? (
                    <img src={n.content} alt={n.title} className="h-full w-full object-cover" />
                  ) : (
                    <FileText className="h-10 w-10 text-(--pri)" />
                  )}
                  <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/75 text-white">
                    {n.category}
                  </span>
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <h3 className="font-display text-sm font-bold text-(--ink) line-clamp-1">{n.title}</h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => setModal({ ...n })} className="p-1.5 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink)">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDelete(n.id)} className="p-1.5 rounded-lg border border-(--line) text-rose-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">{modal.id ? 'Edit Note' : 'Add Note'}</h2>
              <button type="button" onClick={() => setModal(null)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input required value={modal.title} onChange={(e) => setModal({ ...modal, title: e.target.value })} placeholder="Note Title" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input required value={modal.category} onChange={(e) => setModal({ ...modal, category: e.target.value })} placeholder="Category (e.g. SQL, Backend)" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input value={modal.attachmentUrl || ''} onChange={(e) => setModal({ ...modal, attachmentUrl: e.target.value })} placeholder="Google Drive / PDF URL" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input value={modal.content || ''} onChange={(e) => setModal({ ...modal, content: e.target.value })} placeholder="Thumbnail Image URL" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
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
