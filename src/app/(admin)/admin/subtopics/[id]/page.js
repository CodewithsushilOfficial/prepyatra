'use client';

import { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Edit2, Archive } from 'lucide-react';

export default function AdminSubtopicDetailPage({ params }) {
  const { id } = use(params);
  const [subtopic, setSubtopic] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSubtopic = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/subtopics/${id}`);
    const data = await res.json();
    setSubtopic(data.subtopic || null);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/subtopics/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setSubtopic(data.subtopic || null);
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

  async function handleArchiveQuestion(qId) {
    if (!confirm('Archive this question? Student progress will be preserved.')) return;
    await fetch(`/api/admin/questions/${qId}`, { method: 'DELETE' });
    loadSubtopic();
  }

  if (loading) {
    return <div className="h-40 rounded-xl border border-[#27272A] bg-[#0D0D0D] animate-pulse" />;
  }

  if (!subtopic) {
    return <p className="text-sm text-[#A1A1AA]">Subtopic not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={subtopic.topic ? `/admin/topics/${subtopic.topic.id}` : '/admin/subtopics'}
            className="p-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs text-[#22C55E] font-medium">
              {subtopic.topic?.sheet?.title} / {subtopic.topic?.title}
            </p>
            <h1 className="text-2xl font-extrabold text-white">{subtopic.title}</h1>
          </div>
        </div>

        <Link
          href={`/admin/questions/new?subtopicId=${id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-3.5 py-2 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Add Question
        </Link>
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] overflow-hidden">
        {(subtopic.questions || []).length === 0 ? (
          <p className="p-6 text-xs text-[#A1A1AA]">No questions in this subtopic yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#27272A] bg-[#111111] text-[#A1A1AA] uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">Question Title</th>
                <th className="px-4 py-3 font-semibold">Difficulty</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              {subtopic.questions.map((q, idx) => (
                <tr key={q.id} className="hover:bg-[#141416]">
                  <td className="px-4 py-3 text-[#A1A1AA]">{idx + 1}</td>
                  <td className="px-4 py-3 font-medium text-white">{q.title}</td>
                  <td className="px-4 py-3 text-[#A1A1AA]">{q.difficulty}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        q.status === 'PUBLISHED'
                          ? 'bg-[#22C55E]/15 text-[#22C55E]'
                          : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/questions/${q.id}/edit`}
                      className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1D]"
                      title="Edit Question"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleArchiveQuestion(q.id)}
                      className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-red-400 hover:bg-red-500/10"
                      title="Archive Question"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
