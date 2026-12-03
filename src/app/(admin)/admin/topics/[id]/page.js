'use client';

import { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, ChevronRight } from 'lucide-react';

export default function AdminTopicDetailPage({ params }) {
  const { id } = use(params);
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newSubtopicTitle, setNewSubtopicTitle] = useState('');
  const [adding, setAdding] = useState(false);

  const loadTopic = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/topics/${id}`);
    const data = await res.json();
    setTopic(data.topic || null);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/topics/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setTopic(data.topic || null);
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

  async function handleAddSubtopic(e) {
    e.preventDefault();
    if (!newSubtopicTitle.trim()) return;
    setAdding(true);
    const slug = newSubtopicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await fetch('/api/admin/subtopics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topicId: id, title: newSubtopicTitle.trim(), slug, status: 'PUBLISHED' }),
    });
    setNewSubtopicTitle('');
    setAdding(false);
    loadTopic();
  }

  if (loading) {
    return <div className="h-40 rounded-xl border border-[#27272A] bg-[#0D0D0D] animate-pulse" />;
  }

  if (!topic) {
    return <p className="text-sm text-[#A1A1AA]">Topic not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href={topic.sheet ? `/admin/sheets/${topic.sheet.id}` : '/admin/topics'}
          className="p-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <p className="text-xs text-[#22C55E] font-medium">{topic.sheet?.title}</p>
          <h1 className="text-2xl font-extrabold text-white">{topic.title}</h1>
        </div>
      </div>

      <form onSubmit={handleAddSubtopic} className="flex gap-2">
        <input
          type="text"
          value={newSubtopicTitle}
          onChange={(e) => setNewSubtopicTitle(e.target.value)}
          placeholder="New Subtopic title (e.g. Know Basic Maths)..."
          className="flex-1 rounded-lg border border-[#27272A] bg-[#0D0D0D] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
        />
        <button
          type="submit"
          disabled={adding}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-4 py-2 text-xs font-semibold disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Add Subtopic
        </button>
      </form>

      <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] divide-y divide-[#27272A]">
        {(topic.subtopics || []).length === 0 ? (
          <p className="p-6 text-xs text-[#A1A1AA]">No subtopics yet. Add one above.</p>
        ) : (
          topic.subtopics.map((sub, idx) => (
            <Link
              key={sub.id}
              href={`/admin/subtopics/${sub.id}`}
              className="flex items-center justify-between p-4 hover:bg-[#141416] transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {idx + 1}. {sub.title}
                </p>
                <p className="text-xs text-[#A1A1AA] mt-0.5">{sub._count?.questions ?? 0} Questions</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#A1A1AA]" />
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
