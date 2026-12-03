'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Briefcase, Search, Pencil, ListChecks, Plus, X } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminRolesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Development', description: '', status: 'PUBLISHED' });
  const { addToast } = useToast();

  function loadRoles() {
    setLoading(true);
    fetch('/api/student/role-wise')
      .then((res) => res.json())
      .then((json) => {
        setCategories(json.categories || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    loadRoles();
  }, []);

  async function handleCreateRole(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      addToast('Role created', 'success');
      setCreateOpen(false);
      setForm({ name: '', category: 'Development', description: '', status: 'PUBLISHED' });
      loadRoles();
    } catch {
      addToast('Failed to create role', 'error');
    } finally {
      setSaving(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((cat) => ({
        ...cat,
        roles: cat.roles.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            (r.description && r.description.toLowerCase().includes(q))
        ),
      }))
      .filter((cat) => cat.roles.length > 0);
  }, [categories, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          title="Role-Wise Interview Questions"
          description="Open any role card to edit role details or add, edit, and delete interview questions & answers."
        />
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roles..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink) placeholder:text-(--mute) focus:outline-none focus:border-(--pri)"
            />
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90 shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Role
          </button>
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={8} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No roles found"
          description="Role-wise interview tracks will appear here."
        />
      ) : (
        <div className="space-y-10">
          {filtered.map((cat) => (
            <section key={cat.name} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-(--ink)">{cat.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {cat.roles.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-(--line) bg-(--panel) p-5 flex flex-col justify-between gap-4 hover:border-(--pri) transition-colors"
                  >
                    <div className="space-y-2">
                      <Link href={`/admin/resources/roles/${r.id}`}>
                        <h3 className="font-display text-sm font-bold text-(--ink) hover:text-(--pri-t) transition-colors">
                          {r.name}
                        </h3>
                      </Link>
                      {r.description && (
                        <p className="text-xs text-(--mute) line-clamp-2">{r.description}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-(--line)/60">
                      <span className="inline-flex items-center gap-1.5 text-xs text-(--mute)">
                        <ListChecks className="h-3.5 w-3.5" />
                        {r.totalQuestions} Questions
                      </span>
                      <Link
                        href={`/admin/resources/roles/${r.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-(--line) bg-(--bg-secondary) text-(--ink) hover:border-(--pri) hover:text-(--pri-t) transition-colors"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleCreateRole} className="w-full max-w-lg rounded-xl border border-(--line) bg-(--panel) p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-(--ink)">Add New Role</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-4 w-4 text-(--mute)" /></button>
            </div>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Role Name (e.g. Frontend Developer)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            >
              <option value="Development">Development</option>
              <option value="Data & AI">Data &amp; AI</option>
              <option value="DevOps & Cloud">DevOps &amp; Cloud</option>
              <option value="Security & QA">Security &amp; QA</option>
            </select>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Role description"
              className="w-full px-3 py-2 text-sm rounded-lg border border-(--line) bg-(--bg) text-(--ink)"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-(--line) text-(--mute)">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold rounded-lg bg-(--pri) text-black">Create Role</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
