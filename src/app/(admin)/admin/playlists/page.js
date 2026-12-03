'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, PlaySquare, X } from 'lucide-react';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminPlaylistsPage() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [playlistType, setPlaylistType] = useState('DSA');
  const [form, setForm] = useState({
    title: '',
    educator: '',
    category: 'DSA',
    thumbnailUrl: '',
    description: '',
    status: 'PUBLISHED',
  });
  const { addToast } = useToast();

  async function loadPlaylists(q = search) {
    setLoading(true);
    try {
      const sp = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
      const type = sp.get('type');
      const resolvedCategory =
        type === 'system-design'
          ? 'SYSTEM_DESIGN'
          : type === 'core-subjects'
            ? 'CORE_CS'
            : 'DSA';
      setPlaylistType(resolvedCategory);
      setForm((prev) => ({ ...prev, category: resolvedCategory }));
      const params = new URLSearchParams();
      if (q.trim()) params.set('search', q.trim());
      params.set('category', resolvedCategory);
      const url = params.toString()
        ? `/api/admin/modules/playlists?${params.toString()}`
        : '/api/admin/modules/playlists';
      const res = await fetch(url);
      const json = await res.json();
      setPlaylists(json.items || []);
    } catch {
      addToast('Failed to load playlists', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => loadPlaylists(search), 200);
    return () => clearTimeout(timer);
  }, [search]);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const res = await fetch('/api/admin/modules/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, slug }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to create playlist');
      addToast('Playlist created', 'success');
      setModalOpen(false);
      setForm({
        title: '',
        educator: '',
        category: 'DSA',
        thumbnailUrl: '',
        description: '',
        status: 'PUBLISHED',
      });
      loadPlaylists();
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
            {playlistType === 'SYSTEM_DESIGN'
              ? 'System Design Playlists'
              : playlistType === 'CORE_CS'
                ? 'Core Subject Playlists'
                : 'DSA Playlists'}
          </h1>
          <p className="text-sm text-(--mute) mt-1">
            Click any playlist card to edit its details, topics, or video lessons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search playlists..."
              className="h-9 w-52 rounded-xl border border-(--line) bg-(--panel) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
            />
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-(--pri) hover:bg-(--pri-hover) px-4 py-2 text-xs font-semibold text-black transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Playlist
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-56 rounded-xl border border-(--line) bg-(--panel)" />
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <div className="rounded-xl border border-(--line) bg-(--panel) p-10 text-center text-sm text-(--mute)">
          No playlists found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlists.map((p) => (
            <Link key={p.id} href={`/admin/playlists/${p.id}`} className="group">
              <div className="h-full rounded-xl border border-(--line) bg-(--panel) overflow-hidden hover:border-(--pri) transition-colors flex flex-col">
                <div className="aspect-video w-full bg-(--bg-secondary) border-b border-(--line) overflow-hidden flex items-center justify-center">
                  {p.thumbnailUrl ? (
                    <img
                      src={p.thumbnailUrl}
                      alt={p.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <PlaySquare className="h-10 w-10 text-(--pri)" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display text-base font-bold text-(--ink) group-hover:text-(--pri-t) transition-colors line-clamp-2">
                        {p.title}
                      </h2>
                      <span className="rounded-full border border-(--line) bg-(--bg-secondary) px-2 py-0.5 text-[10px] font-semibold text-(--mute) shrink-0">
                        {p.status}
                      </span>
                    </div>
                    {p.educator && (
                      <p className="text-xs text-(--mute) mt-1">By {p.educator}</p>
                    )}
                  </div>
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
              <h2 className="font-display text-base font-bold text-(--ink)">Add Playlist</h2>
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
                <label className="block font-semibold text-(--ink) mb-1">Playlist Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Creator / Educator</label>
                <input
                  type="text"
                  value={form.educator}
                  onChange={(e) => setForm({ ...form, educator: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Thumbnail URL</label>
                <input
                  type="url"
                  value={form.thumbnailUrl}
                  onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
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
                  {saving ? 'Creating...' : 'Create Playlist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
