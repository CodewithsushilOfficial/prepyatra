'use client';

import AdminModulePage from '@/components/admin/AdminModulePage';

export default function AdminPlaylistsPage() {
  return (
    <AdminModulePage
      title="Learning Playlists"
      description="Manage DSA and System Design video playlists."
      moduleName="playlists"
      columns={[
        { key: 'title', label: 'Playlist Title', render: (r) => <span className="font-semibold">{r.title}</span> },
        { key: 'instructor', label: 'Instructor' },
        { key: 'category', label: 'Category' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'title', label: 'Playlist Title', required: true, placeholder: 'e.g. Striver DP Series' },
        { name: 'slug', label: 'Slug', placeholder: 'e.g. striver-dp-series' },
        { name: 'instructor', label: 'Instructor', placeholder: 'e.g. Raj Vikramaditya' },
        { name: 'youtubeUrl', label: 'YouTube Playlist URL', placeholder: 'https://youtube.com/...' },
        { name: 'category', label: 'Category', placeholder: 'DSA / System Design' },
      ]}
    />
  );
}
