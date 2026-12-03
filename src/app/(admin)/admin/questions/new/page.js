'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NewQuestionPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [status, setStatus] = useState('DRAFT');
  const [problemStatement, setProblemStatement] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const res = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, slug, difficulty, status, problemStatement }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create question');
      router.push('/admin/questions');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/questions"
          className="p-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Add New Question</h1>
          <p className="text-xs text-[#A1A1AA]">Create a new question in the centralized Question Bank.</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Question Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Two Sum"
            className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Problem Statement</label>
          <textarea
            rows={5}
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="Describe the problem..."
            className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            href="/admin/questions"
            className="rounded-lg border border-[#27272A] px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-4 py-2 text-xs font-semibold disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Question'}
          </button>
        </div>
      </form>
    </div>
  );
}
