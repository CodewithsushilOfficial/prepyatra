'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function EditQuestionPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [status, setStatus] = useState('DRAFT');
  const [problemStatement, setProblemStatement] = useState('');
  const [problemUrl, setProblemUrl] = useState('');
  const [leetcodeUrl, setLeetcodeUrl] = useState('');
  const [gfgUrl, setGfgUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  useEffect(() => {
    fetch(`/api/admin/questions/${id}`)
      .then((res) => res.json())
      .then((data) => {
        const q = data.question;
        if (q) {
          setTitle(q.title || '');
          setDifficulty(q.difficulty || 'MEDIUM');
          setStatus(q.status || 'DRAFT');
          setProblemStatement(q.problemStatement || '');
          const links = q.links || [];
          setProblemUrl(links.find((l) => l.platform === 'TUF' || l.platform === 'OTHER')?.url || '');
          setLeetcodeUrl(links.find((l) => l.platform === 'LEETCODE')?.url || '');
          setGfgUrl(links.find((l) => l.platform === 'GFG')?.url || '');
          setYoutubeUrl(links.find((l) => l.platform === 'YOUTUBE')?.url || '');
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const links = [
        { platform: 'OTHER', url: problemUrl, label: 'Problem Link' },
        { platform: 'LEETCODE', url: leetcodeUrl, label: 'LeetCode' },
        { platform: 'GFG', url: gfgUrl, label: 'GFG' },
        { platform: 'YOUTUBE', url: youtubeUrl, label: 'YouTube' },
      ].filter((l) => l.url && l.url.trim());

      const res = await fetch(`/api/admin/questions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, difficulty, status, problemStatement, links }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to update question');
      }
      router.push('/admin/questions');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="h-48 rounded-xl border border-[#27272A] bg-[#0D0D0D] animate-pulse" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/questions" className="p-2 rounded-lg border border-[#27272A] bg-[#0D0D0D] text-[#A1A1AA] hover:text-white">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-white">Edit Question</h1>
          <p className="text-xs text-[#A1A1AA]">Updating preserves all existing student progress and bookmarks.</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Question Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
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
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Problem Statement</label>
          <textarea
            rows={4}
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#27272A]">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">Problem URL</label>
            <input
              type="url"
              value={problemUrl}
              onChange={(e) => setProblemUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">LeetCode URL</label>
            <input
              type="url"
              value={leetcodeUrl}
              onChange={(e) => setLeetcodeUrl(e.target.value)}
              placeholder="https://leetcode.com/..."
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">GFG URL</label>
            <input
              type="url"
              value={gfgUrl}
              onChange={(e) => setGfgUrl(e.target.value)}
              placeholder="https://geeksforgeeks.org/..."
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA] mb-1">YouTube URL</label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtube.com/..."
              className="w-full rounded-lg border border-[#27272A] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#22C55E]"
            />
          </div>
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
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
