'use client';

import { useEffect, useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X, FileUser } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminResumeTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  function load() {
    setLoading(true);
    fetch('/api/admin/modules/resume-templates')
      .then((res) => res.json())
      .then((json) => {
        setTemplates(json.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) => t.name.toLowerCase().includes(q) || (t.category && t.category.toLowerCase().includes(q))
    );
  }, [templates, search]);

  async function handleSave(e) {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const isEdit = !!modal.id;
      const res = await fetch('/api/admin/modules/resume-templates', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEdit ? { id: modal.id } : {}),
          name: modal.name,
          category: modal.category || 'ATS-Friendly',
          previewUrl: modal.previewUrl || '',
          downloadUrl: modal.downloadUrl || modal.previewUrl || '',
          description: modal.description || '',
          status: 'PUBLISHED',
        }),
      });
      if (!res.ok) throw new Error();
      addToast(isEdit ? 'Template updated' : 'Template added', 'success');
      setModal(null);
      load();
    } catch {
      addToast('Failed to save template', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this resume template?')) return;
    try {
      const res = await fetch(`/api/admin/modules/resume-templates?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      addToast('Template deleted', 'success');
      load();
    } catch {
      addToast('Failed to delete', 'error');
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader title="Resume Templates" description="Manage ATS-friendly resume templates, preview images, and download links." />
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink)"
            />
          </div>
          <button
            type="button"
            onClick={() => setModal({ name: '', category: 'ATS-Friendly', previewUrl: '', downloadUrl: '', description: '' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90 shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Template
          </button>
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={FileUser} title="No resume templates found" description="Add a resume template to get started." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t) => (
            <div key={t.id} className="rounded-xl border border-(--line) bg-(--panel) overflow-hidden flex flex-col">
              <div className="aspect-[3/4] w-full bg-white p-3 flex items-center justify-center overflow-hidden">
                {t.previewUrl ? (
                  <img src={t.previewUrl} alt={t.name} className="h-full w-full object-contain" />
                ) : (
                  <FileUser className="h-12 w-12 text-zinc-400" />
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-2 border-t border-(--line)">
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-(--ink) line-clamp-1">{t.name}</h3>
                  <p className="text-xs text-(--mute)">{t.category}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => setModal({ ...t })} className="p-1.5 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink)">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg border border-(--line) text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-lg rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">{modal.id ? 'Edit Template' : 'Add Template'}</h2>
              <button type="button" onClick={() => setModal(null)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input required value={modal.name} onChange={(e) => setModal({ ...modal, name: e.target.value })} placeholder="Template Name" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input required value={modal.category} onChange={(e) => setModal({ ...modal, category: e.target.value })} placeholder="Category (e.g. ATS-Friendly, Minimal)" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input value={modal.previewUrl || ''} onChange={(e) => setModal({ ...modal, previewUrl: e.target.value })} placeholder="Preview Image URL" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input required value={modal.downloadUrl || ''} onChange={(e) => setModal({ ...modal, downloadUrl: e.target.value })} placeholder="Download File URL (PDF/DOCX)" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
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
