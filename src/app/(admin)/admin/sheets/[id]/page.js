'use client';

import { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, ChevronRight, Globe, FileEdit, Upload } from 'lucide-react';

export default function AdminSheetDetailPage({ params }) {
  const { id } = use(params);
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [adding, setAdding] = useState(false);

  const loadSheet = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/sheets/${id}`);
    const data = await res.json();
    setSheet(data.sheet || null);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/sheets/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setSheet(data.sheet || null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function togglePublish() {
    if (!sheet) return;
    const nextStatus = sheet.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await fetch(`/api/admin/sheets/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    loadSheet();
  }

  async function handleAddTopic(e) {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    setAdding(true);
    const slug = newTopicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await fetch('/api/admin/topics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sheetId: id, title: newTopicTitle.trim(), slug, status: 'PUBLISHED' }),
    });
    setNewTopicTitle('');
    setAdding(false);
    loadSheet();
  }

  if (loading) {
    return <div className="h-40 rounded-xl border border-[#27272A] bg-[#0D0D0D] animate-pulse" />;
  }

  if (!sheet) {
    return <p className="text-sm text-[#A1A1AA]">Sheet not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/sheets" className="p-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] text-[#A1A1AA] hover:text-white">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-white">{sheet.title}</h1>
            <p className="text-xs text-[#A1A1AA]">
              /{sheet.slug} · {sheet._count?.topics ?? 0} Topics · {sheet._count?.questions ?? 0} Questions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs font-semibold text-white hover:border-[#22C55E]"
          >
            <Upload className="h-3.5 w-3.5 text-[#22C55E]" /> Import CSV
          </Link>
          <button
            type="button"
            onClick={togglePublish}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
              sheet.status === 'PUBLISHED'
                ? 'border border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]'
                : 'bg-[#22C55E] text-black hover:bg-[#16A34A]'
            }`}
          >
            {sheet.status === 'PUBLISHED' ? <FileEdit className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
            {sheet.status === 'PUBLISHED' ? 'Unpublish' : 'Publish Sheet'}
          </button>
        </div>
      </div>

      <form onSubmit={handleAddTopic} className="flex gap-2">
        <input
          type="text"
          value={newTopicTitle}
          onChange={(e) => setNewTopicTitle(e.target.value)}
          placeholder="New Topic title (e.g. Learn the Basics)..."
          className="flex-1 rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
        />
        <button
          type="submit"
          disabled={adding}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-4 py-2 text-xs font-semibold disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Add Topic
        </button>
      </form>

      <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] divide-y divide-[#27272A]">
        {(sheet.topics || []).length === 0 ? (
          <p className="p-6 text-xs text-[#A1A1AA]">No topics yet. Add a topic above or import a CSV.</p>
        ) : (
          sheet.topics.map((topic, idx) => (
            <Link
              key={topic.id}
              href={`/admin/topics/${topic.id}`}
              className="flex items-center justify-between p-4 hover:bg-[#141416] transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {idx + 1}. {topic.title}
                </p>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  {topic._count?.subtopics ?? 0} Subtopics · {topic._count?.questions ?? 0} Questions
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#A1A1AA]" />
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
