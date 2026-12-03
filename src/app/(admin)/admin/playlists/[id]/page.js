'use client';

import { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Pencil, Trash2, Search, X, ChevronDown, ChevronUp } from 'lucide-react';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';
import { useToast } from '@/components/shared/feedback/ToastProvider';

export default function AdminPlaylistDetailPage({ params }) {
  const { id } = use(params);
  const pathname = usePathname();
  const [playlist, setPlaylist] = useState(null);
  const isCoreSubject = pathname?.startsWith('/admin/subjects') || playlist?.category === 'CORE_CS';
  const isSystemDesign = playlist?.category === 'SYSTEM_DESIGN';
  const backHref = isCoreSubject
    ? '/admin/subjects'
    : isSystemDesign
      ? '/admin/playlists?type=system-design'
      : '/admin/playlists';
  const backLabel = isCoreSubject
    ? 'Back to Core Subjects'
    : isSystemDesign
      ? 'Back to System Design Playlists'
      : 'Back to DSA Playlists';
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [editingVideo, setEditingVideo] = useState(null);
  const [openTopics, setOpenTopics] = useState({});
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/playlists/${id}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load');
      setPlaylist(json.playlist);
      const vids = json.videos || [];
      setVideos(vids);
      if (vids.length > 0) {
        setOpenTopics({ [vids[0].duration || 'Course Videos']: true });
      }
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
    if (!search.trim()) return videos;
    const s = search.trim().toLowerCase();
    return videos.filter(
      (v) =>
        v.title.toLowerCase().includes(s) ||
        (v.duration || '').toLowerCase().includes(s)
    );
  }, [videos, search]);

  const groupedTopics = useMemo(() => {
    const map = new Map();
    for (const v of filtered) {
      const topic = v.duration || 'Course Videos';
      if (!map.has(topic)) map.set(topic, []);
      map.get(topic).push(v);
    }
    return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
  }, [filtered]);

  async function handleSavePlaylist(e) {
    e.preventDefault();
    if (!editingPlaylist) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/playlists/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingPlaylist),
      });
      if (!res.ok) throw new Error('Failed to update playlist');
      addToast('Playlist updated', 'success');
      setEditingPlaylist(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveVideo(e) {
    e.preventDefault();
    if (!editingVideo) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/playlists/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoId: editingVideo.id,
          title: editingVideo.title,
          videoUrl: editingVideo.videoUrl,
          duration: editingVideo.duration,
          displayOrder: Number(editingVideo.displayOrder) || 0,
        }),
      });
      if (!res.ok) throw new Error('Failed to update video');
      addToast('Video updated', 'success');
      setEditingVideo(null);
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteVideo(v) {
    if (!confirm(`Delete "${v.title}"?`)) return;
    try {
      const res = await fetch(
        `/api/admin/playlists/${id}?videoId=${encodeURIComponent(v.id)}`,
        { method: 'DELETE' }
      );
      if (!res.ok) throw new Error('Failed to delete video');
      addToast('Video deleted', 'success');
      loadData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  if (loading) {
    return <div className="p-6 text-sm text-(--mute)">Loading playlist...</div>;
  }

  if (!playlist) {
    return (
      <div className="p-6 space-y-3">
        <p className="text-sm text-(--danger)">Playlist not found.</p>
        <Link href={backHref} className="text-xs text-(--pri-t) hover:underline">
          ← {backLabel}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-(--mute) hover:text-(--ink)"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {backLabel}
      </Link>

      <div className="rounded-xl border border-(--line) bg-(--panel) p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-extrabold text-(--ink)">{playlist.title}</h1>
          <p className="text-xs text-(--mute) mt-0.5">
            By {playlist.educator || 'PrepYatra'} • {videos.length} Videos • Status: {playlist.status}
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="h-3.5 w-3.5 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search videos or topics..."
              className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) pl-8 pr-3 text-xs text-(--ink) focus:outline-none focus:border-(--pri)"
            />
          </div>
          <button
            type="button"
            onClick={() => setEditingPlaylist({ ...playlist })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-(--line) bg-(--bg) px-3 py-2 text-xs font-semibold text-(--ink) hover:border-(--pri) shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Playlist
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {groupedTopics.map((topic) => {
          const isOpen = !!openTopics[topic.title] || search.trim().length > 0;
          return (
            <div
              key={topic.title}
              className="rounded-xl border border-(--line) bg-(--panel) overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  setOpenTopics((prev) => ({ ...prev, [topic.title]: !prev[topic.title] }))
                }
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-(--bg-secondary)/40 transition-colors text-left"
              >
                <span className="font-display text-sm font-bold text-(--ink)">{topic.title}</span>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-(--mute)">{topic.items.length} Videos</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-(--mute)" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-(--mute)" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-(--line) overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-(--line) text-[11px] uppercase text-(--mute) bg-(--bg-secondary)/30">
                      <tr>
                        <th className="px-4 py-2.5 w-16">Order</th>
                        <th className="px-4 py-2.5">Title</th>
                        <th className="px-4 py-2.5 text-center w-20">Link</th>
                        <th className="px-4 py-2.5 text-right w-40">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-(--line)">
                      {topic.items.map((v) => (
                        <tr key={v.id} className="hover:bg-(--bg-secondary)/30">
                          <td className="px-4 py-3 text-(--mute)">{v.displayOrder}</td>
                          <td className="px-4 py-3 font-semibold text-(--ink)">{v.title}</td>
                          <td className="px-4 py-3 text-center">
                            {v.videoUrl && (
                              <a
                                href={v.videoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-(--line) hover:border-(--pri)"
                              >
                                <PlatformIcon url={v.videoUrl} className="h-4 w-4" />
                              </a>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingVideo({ ...v })}
                                className="inline-flex items-center gap-1 rounded-lg border border-(--line) px-2.5 py-1 text-xs text-(--ink) hover:border-(--pri)"
                              >
                                <Pencil className="h-3 w-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVideo(v)}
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
              )}
            </div>
          );
        })}
      </div>

      {editingPlaylist && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-(--line) bg-(--panel) p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-(--line) pb-3">
              <h2 className="font-display text-base font-bold text-(--ink)">Edit Playlist</h2>
              <button type="button" onClick={() => setEditingPlaylist(null)} className="p-1 text-(--mute)">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSavePlaylist} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editingPlaylist.title || ''}
                  onChange={(e) => setEditingPlaylist({ ...editingPlaylist, title: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Educator</label>
                  <input
                    type="text"
                    value={editingPlaylist.educator || ''}
                    onChange={(e) => setEditingPlaylist({ ...editingPlaylist, educator: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-(--ink) mb-1">Status</label>
                  <select
                    value={editingPlaylist.status || 'PUBLISHED'}
                    onChange={(e) => setEditingPlaylist({ ...editingPlaylist, status: e.target.value })}
                    className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-2 text-(--ink)"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Thumbnail URL</label>
                <input
                  type="url"
                  value={editingPlaylist.thumbnailUrl || ''}
                  onChange={(e) => setEditingPlaylist({ ...editingPlaylist, thumbnailUrl: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingPlaylist.description || ''}
                  onChange={(e) => setEditingPlaylist({ ...editingPlaylist, description: e.target.value })}
                  className="w-full rounded-lg border border-(--line) bg-(--bg) p-2.5 text-(--ink)"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPlaylist(null)}
                  className="rounded-lg border border-(--line) px-4 py-2 font-semibold text-(--mute)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-(--pri) px-4 py-2 font-semibold text-black disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Playlist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-(--line) bg-(--panel) p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-(--line) pb-3">
              <h2 className="font-display text-base font-bold text-(--ink)">Edit Video Lesson</h2>
              <button type="button" onClick={() => setEditingVideo(null)} className="p-1 text-(--mute)">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveVideo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Lesson Title</label>
                <input
                  type="text"
                  required
                  value={editingVideo.title || ''}
                  onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Topic / Section</label>
                <input
                  type="text"
                  value={editingVideo.duration || ''}
                  onChange={(e) => setEditingVideo({ ...editingVideo, duration: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">YouTube Video URL</label>
                <input
                  type="url"
                  required
                  value={editingVideo.videoUrl || ''}
                  onChange={(e) => setEditingVideo({ ...editingVideo, videoUrl: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div>
                <label className="block font-semibold text-(--ink) mb-1">Display Order</label>
                <input
                  type="number"
                  value={editingVideo.displayOrder || 0}
                  onChange={(e) => setEditingVideo({ ...editingVideo, displayOrder: e.target.value })}
                  className="h-9 w-full rounded-lg border border-(--line) bg-(--bg) px-3 text-(--ink)"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="rounded-lg border border-(--line) px-4 py-2 font-semibold text-(--mute)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-(--pri) px-4 py-2 font-semibold text-black disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
