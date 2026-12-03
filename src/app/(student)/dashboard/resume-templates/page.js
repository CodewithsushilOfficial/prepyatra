'use client';

import { useEffect, useState, useMemo } from 'react';
import { FileUser, Eye, Download, Search, X, ZoomIn, ZoomOut } from 'lucide-react';
import { PageHeader, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

export default function StudentResumeTemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    fetch('/api/student/modules/resume-templates')
      .then((res) => res.json())
      .then((json) => {
        setTemplates(json.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') setPreview(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.category && t.category.toLowerCase().includes(q))
    );
  }, [templates, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          title="Resume Templates"
          description="Stand out from the crowd with these battle-tested, ATS-friendly resume templates. Preview and download professional resume templates to build a strong application for top companies."
        />
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--mute)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-(--line) bg-(--panel) text-(--ink)"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileUser}
          title="No resume templates available yet"
          description="Published resume templates will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-(--line) bg-(--panel) overflow-hidden flex flex-col hover:border-(--pri) transition-colors"
            >
              <div
                onClick={() => {
                  setPreview(t);
                  setZoom(1);
                }}
                className="aspect-[3/4] w-full bg-white p-3 flex items-center justify-center cursor-pointer overflow-hidden"
              >
                {t.previewUrl ? (
                  <img
                    src={t.previewUrl}
                    alt={t.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <FileUser className="h-12 w-12 text-zinc-400" />
                )}
              </div>

              <div className="p-4 space-y-3 border-t border-(--line)">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-(--ink) line-clamp-1">
                    {t.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-(--bg-secondary) border border-(--line) text-(--mute) shrink-0">
                    {t.category}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreview(t);
                      setZoom(1);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-(--line) bg-(--bg-secondary) text-(--ink) hover:border-(--pri)"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <a
                    href={t.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-(--pri) text-black hover:opacity-90"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col p-4">
          <div className="flex items-center justify-between pb-3 text-white">
            <h2 className="font-display text-lg font-bold">{preview.name}</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-xs font-mono">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto flex items-center justify-center">
            <img
              src={preview.previewUrl}
              alt={preview.name}
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
              className="max-h-full max-w-full object-contain bg-white rounded-lg transition-transform"
            />
          </div>
        </div>
      )}
    </div>
  );
}
