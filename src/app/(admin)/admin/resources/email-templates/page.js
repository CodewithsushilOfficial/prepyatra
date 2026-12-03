'use client';

import { useEffect, useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, X, Mail } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminEmailTemplatesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  function load() {
    setLoading(true);
    fetch('/api/admin/modules/email-templates')
      .then((res) => res.json())
      .then((json) => {
        setItems(json.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = items.filter(
      (t) =>
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
    );
    const map = new Map();
    for (const t of filtered) {
      const cat = t.category || 'General';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(t);
    }
    return Array.from(map.entries()).map(([name, list]) => ({ name, list }));
  }, [items, search]);

  async function handleSave(e) {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    try {
      const isEdit = !!modal.id;
      const res = await fetch('/api/admin/modules/email-templates', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEdit ? { id: modal.id } : {}),
          title: modal.title,
          subject: modal.subject,
          body: modal.body,
          category: modal.category || 'Tech Stack Specific',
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
    if (!confirm('Delete this email template?')) return;
    try {
      const res = await fetch(`/api/admin/modules/email-templates?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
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
        <PageHeader title="Cold Email Templates" description="Create, edit, and organize cold email templates." />
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
          </div>
          <button
            type="button"
            onClick={() => setModal({ title: '', subject: '', body: '', category: 'Tech Stack Specific' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90 shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Template
          </button>
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={8} />
      ) : grouped.length === 0 ? (
        <EmptyState icon={Mail} title="No templates found" description="Add a cold email template to get started." />
      ) : (
        <div className="space-y-10">
          {grouped.map((grp) => (
            <section key={grp.name} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-(--ink)">{grp.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {grp.list.map((t) => (
                  <div key={t.id} className="rounded-xl border border-(--line) bg-(--panel) p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="font-display text-sm font-bold text-(--ink) line-clamp-2">{t.title}</h3>
                      <p className="text-xs text-(--mute) line-clamp-2">{t.subject}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-(--line)/60">
                      <span className="px-2 py-0.5 rounded text-[11px] bg-amber-500/15 text-amber-400">{t.category}</span>
                      <div className="flex items-center gap-1.5">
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
            </section>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="w-full max-w-2xl rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">{modal.id ? 'Edit Template' : 'Add Template'}</h2>
              <button type="button" onClick={() => setModal(null)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input required value={modal.title} onChange={(e) => setModal({ ...modal, title: e.target.value })} placeholder="Title" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input required value={modal.category} onChange={(e) => setModal({ ...modal, category: e.target.value })} placeholder="Category (e.g. Tech Stack Specific)" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <input required value={modal.subject} onChange={(e) => setModal({ ...modal, subject: e.target.value })} placeholder="Email Subject" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
            <textarea rows={7} required value={modal.body} onChange={(e) => setModal({ ...modal, body: e.target.value })} placeholder="Email Body" className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)" />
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
