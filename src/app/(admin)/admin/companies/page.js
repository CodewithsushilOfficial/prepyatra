'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, ListChecks, X } from 'lucide-react';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    category: 'Product Based',
    logoUrl: '',
    website: '',
    description: '',
    status: 'PUBLISHED',
  });
  const { addToast } = useToast();

  async function loadCompanies(q = search) {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/admin/modules/companies?search=${encodeURIComponent(q.trim())}`
        : '/api/admin/modules/companies';
      const res = await fetch(url);
      const json = await res.json();
      setCompanies(json.items || []);
    } catch {
      addToast('Failed to load companies', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => loadCompanies(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug =
        form.slug.trim() ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
      const res = await fetch('/api/admin/modules/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, slug }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to create company');
      addToast('Company created', 'success');
      setModalOpen(false);
      setForm({
        name: '',
        slug: '',
        category: 'Product Based',
        logoUrl: '',
        website: '',
        description: '',
        status: 'PUBLISHED',
      });
      loadCompanies();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-(--ink)">
            Company Wise DSA
          </h1>
          <p className="text-sm text-(--mute) mt-1">
            Click any company card to view, edit, or delete its questions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies..."
              className="h-9 w-52 rounded-xl border border-(--line) bg-(--panel) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
            />
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-(--pri) hover:bg-(--pri-hover) px-4 py-2 text-xs font-semibold text-black transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Company
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-44 rounded-xl border border-(--line) bg-(--panel)" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="rounded-xl border border-(--line) bg-(--panel) p-10 text-center text-sm text-(--mute)">
          No companies found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {companies.map((c) => (
            <Link key={c.id} href={`/admin/companies/${c.id}`} className="group">
              <div className="h-full rounded-xl border border-(--line) bg-(--panel) p-5 hover:border-(--pri) transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {c.logoUrl ? (
                        <img
                          src={c.logoUrl}
                          alt={c.name}
                          className="h-9 w-9 rounded-lg object-contain bg-(--bg-secondary) p-1 border border-(--line)"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-lg bg-(--pri)/15 border border-(--pri)/30 flex items-center justify-center text-xs font-extrabold text-(--pri-t)">
                          {c.name?.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="font-display text-sm font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors truncate">
                          {c.name}
                        </h2>
                        {c.category && (
                          <p className="text-[11px] text-(--mute) truncate">{c.category}</p>
                        )}
                      </div>
                    </div>
                    <span className="rounded-full border border-(--line) bg-(--bg-secondary) px-2 py-0.5 text-[10px] font-semibold text-(--mute) shrink-0">
                      {c.status}
                    </span>
                  </div>

                  <p className="text-xs text-(--mute) line-clamp-2 leading-relaxed">
                    {c.description || `Manage ${c.name} DSA interview questions.`}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-(--line) flex items-center justify-between text-xs text-(--mute)">
                  <span className="inline-flex items-center gap-1.5 font-medium text-(--ink)">
                    <ListChecks className="h-3.5 w-3.5 text-(--pri)" />
                    Manage Questions
                  </span>
                  <span className="text-[11px] text-(--pri-t) font-semibold group-hover:underline">
                    Open →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-(--line) bg-(--panel) p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-(--line) pb-3">
              <h2 className="font-display text-base font-bold text-(--ink)">Add Company</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-(--mute) hover:text-(--ink)"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Google"
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Category</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Logo URL</label>
                <input
                  type="url"
                  value={form.logoUrl}
                  onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                  placeholder="https://..."
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-(--line) bg-(--bg) p-2.5 text-(--ink)"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-(--line) px-4 py-2 font-semibold text-(--mute)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-(--pri) px-4 py-2 font-semibold text-black disabled:opacity-50"
                >
                  {saving ? 'Creating...' : 'Create Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
