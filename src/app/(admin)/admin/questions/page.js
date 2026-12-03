'use client';

import { useEffect, useState } from 'react';
import { Search, CheckCircle2, Archive } from 'lucide-react';

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadQuestions() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (statusFilter) params.set('status', statusFilter);
    const res = await fetch(`/api/admin/questions?${params.toString()}`);
    const json = await res.json();
    setQuestions(json.questions || []);
    setLoading(false);
  }

  useEffect(() => {
    loadQuestions();
  }, [statusFilter]);

  async function updateStatus(id, status) {
    await fetch('/api/admin/questions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    loadQuestions();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--ink)]">Question Bank</h1>
          <p className="text-sm text-[var(--mute)] mt-1">
            Search, filter, publish, or archive questions across all sheets.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[var(--mute)] absolute left-3 top-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadQuestions()}
            placeholder="Search question title and press Enter..."
            className="w-full h-10 rounded-lg border border-[var(--line)] bg-[var(--panel)] pl-9 pr-3 text-sm text-[var(--ink)]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 text-sm text-[var(--ink)]"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-[var(--mute)]">Loading questions...</div>
        ) : questions.length === 0 ? (
          <div className="p-6 text-sm text-[var(--mute)]">No questions found.</div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {questions.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--ink)]">{item.title}</h3>
                  <p className="text-xs text-[var(--mute)]">
                    {item.sheet?.title} {item.topic ? `· ${item.topic.title}` : ''} · {item.difficulty}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {item.status !== 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, 'PUBLISHED')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 text-emerald-400 px-2.5 py-1 text-xs font-semibold"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                    </button>
                  )}
                  {item.status !== 'ARCHIVED' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, 'ARCHIVED')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] text-[var(--mute)] hover:text-red-400 px-2.5 py-1 text-xs font-semibold"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
