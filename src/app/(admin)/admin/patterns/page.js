'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Plus,
  Search,
  GitBranch,
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  X,
  ExternalLink,
} from 'lucide-react';
import { Card, Badge, EmptyState, CardGridSkeleton } from '@/components/shared/ui';
import { PlatformIcon } from '@/components/shared/ui/PlatformIcon';
import { useToast } from '@/components/shared/feedback/ToastProvider';

const EMPTY_PATTERN_FORM = {
  name: '',
  description: '',
  displayOrder: 0,
  status: 'PUBLISHED',
};

const EMPTY_QUESTION_FORM = {
  title: '',
  difficulty: 'MEDIUM',
  status: 'PUBLISHED',
  leetcodeUrl: '',
  gfgUrl: '',
  youtubeUrl: '',
  displayOrder: 0,
};

export default function AdminPatternsPage() {
  const [patterns, setPatterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');
  const [openPatterns, setOpenPatterns] = useState({});
  const [patternQuestions, setPatternQuestions] = useState({});
  const [loadingQuestions, setLoadingQuestions] = useState({});

  const [patternModalOpen, setPatternModalOpen] = useState(false);
  const [editingPattern, setEditingPattern] = useState(null);
  const [patternForm, setPatternForm] = useState(EMPTY_PATTERN_FORM);
  const [savingPattern, setSavingPattern] = useState(false);

  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [activePatternId, setActivePatternId] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION_FORM);
  const [savingQuestion, setSavingQuestion] = useState(false);

  const { addToast } = useToast();

  const fetchPatternQuestions = useCallback(
    async (patternId) => {
      setLoadingQuestions((prev) => ({ ...prev, [patternId]: true }));
      try {
        const res = await fetch(`/api/admin/patterns/${patternId}`);
        const json = await res.json();
        if (res.ok) {
          setPatternQuestions((prev) => ({
            ...prev,
            [patternId]: json.questions || [],
          }));
        }
      } catch {
        addToast('Failed to load pattern questions', 'error');
      } finally {
        setLoadingQuestions((prev) => ({ ...prev, [patternId]: false }));
      }
    },
    [addToast]
  );

  const loadPatterns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/modules/patterns');
      const json = await res.json();
      const list = json.items || [];
      setPatterns(list);
      if (list.length > 0) {
        const firstId = list[0].id;
        setOpenPatterns((prev) => (Object.keys(prev).length === 0 ? { [firstId]: true } : prev));
        fetchPatternQuestions(firstId);
      }
    } catch {
      addToast('Failed to load patterns', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast, fetchPatternQuestions]);

  useEffect(() => {
    loadPatterns();
  }, [loadPatterns]);

  function togglePattern(patternId) {
    setOpenPatterns((prev) => {
      const nextOpen = !prev[patternId];
      if (nextOpen && !patternQuestions[patternId]) {
        fetchPatternQuestions(patternId);
      }
      return { ...prev, [patternId]: nextOpen };
    });
  }

  function openCreatePattern() {
    setEditingPattern(null);
    setPatternForm({ ...EMPTY_PATTERN_FORM, displayOrder: patterns.length + 1 });
    setPatternModalOpen(true);
  }

  function openEditPattern(pattern) {
    setEditingPattern(pattern);
    setPatternForm({
      name: pattern.name || '',
      description: pattern.description || '',
      displayOrder: pattern.displayOrder ?? 0,
      status: pattern.status || 'PUBLISHED',
    });
    setPatternModalOpen(true);
  }

  async function handleSavePattern(e) {
    e.preventDefault();
    setSavingPattern(true);
    try {
      if (editingPattern) {
        const res = await fetch(`/api/admin/patterns/${editingPattern.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patternForm),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to update pattern');
        addToast('Pattern updated', 'success');
      } else {
        const slug = patternForm.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const res = await fetch('/api/admin/modules/patterns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...patternForm, slug }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to create pattern');
        addToast('Pattern created', 'success');
      }
      setPatternModalOpen(false);
      loadPatterns();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingPattern(false);
    }
  }

  async function handleDeletePattern(pattern) {
    if (!confirm(`Delete pattern "${pattern.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/patterns/${pattern.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete pattern');
      addToast('Pattern deleted', 'success');
      loadPatterns();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  function openCreateQuestion(patternId) {
    setActivePatternId(patternId);
    setEditingQuestion(null);
    const existing = patternQuestions[patternId] || [];
    setQuestionForm({ ...EMPTY_QUESTION_FORM, displayOrder: existing.length + 1 });
    setQuestionModalOpen(true);
  }

  function openEditQuestion(patternId, q) {
    setActivePatternId(patternId);
    setEditingQuestion(q);
    setQuestionForm({
      title: q.title || '',
      difficulty: q.difficulty || 'MEDIUM',
      status: q.status || 'PUBLISHED',
      leetcodeUrl: q.leetcodeUrl || '',
      gfgUrl: q.gfgUrl || '',
      youtubeUrl: q.youtubeUrl || '',
      displayOrder: q.displayOrder ?? 0,
    });
    setQuestionModalOpen(true);
  }

  async function handleSaveQuestion(e) {
    e.preventDefault();
    if (!activePatternId) return;
    setSavingQuestion(true);
    try {
      if (editingQuestion) {
        const res = await fetch(`/api/admin/questions/${editingQuestion.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(questionForm),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to update question');
        addToast('Question updated', 'success');
      } else {
        const slug = `${questionForm.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
        const res = await fetch('/api/admin/questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...questionForm, slug, patternIds: [activePatternId] }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to create question');
        addToast('Question added to pattern', 'success');
      }
      setQuestionModalOpen(false);
      await fetchPatternQuestions(activePatternId);
      loadPatterns();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingQuestion(false);
    }
  }

  async function handleDeleteQuestion(patternId, q) {
    if (!confirm(`Delete question "${q.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/questions/${q.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete question');
      addToast('Question deleted', 'success');
      await fetchPatternQuestions(patternId);
      loadPatterns();
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  const filteredPatterns = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patterns;
    return patterns.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }, [patterns, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-(--ink) flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <GitBranch className="w-4 h-4" />
            </span>
            20 DSA Patterns
          </h1>
          <p className="text-sm text-(--mute) mt-1">
            Click any pattern to view, add, edit, or delete its questions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreatePattern}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] px-4 py-2.5 text-xs font-semibold text-white transition-colors w-fit"
        >
          <Plus className="h-4 w-4" />
          Add Pattern
        </button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-(--mute) absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patterns..."
            className="h-9 w-full rounded-xl border border-(--line) bg-(--bg) pl-9 pr-3 text-xs text-(--ink) focus:outline-none focus:border-[var(--brand)]"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficulty(diff)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                difficulty === diff
                  ? 'bg-[var(--brand)] text-white'
                  : 'bg-(--bg) text-(--mute) hover:text-(--ink) border border-(--line)'
              }`}
            >
              {diff === 'ALL' ? 'All Difficulties' : diff}
            </button>
          ))}
        </div>
      </Card>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : filteredPatterns.length === 0 ? (
        <EmptyState
          title="No patterns found"
          description="Create a new DSA pattern or adjust your search."
        />
      ) : (
        <div className="space-y-3">
          {filteredPatterns.map((pattern) => {
            const isOpen = Boolean(openPatterns[pattern.id]);
            const rawQuestions = patternQuestions[pattern.id] || [];
            const questions =
              difficulty === 'ALL'
                ? rawQuestions
                : rawQuestions.filter((q) => q.difficulty === difficulty);
            const qCount = pattern.questionCount ?? rawQuestions.length ?? 0;

            return (
              <Card key={pattern.id} className="overflow-hidden">
                <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => togglePattern(pattern.id)}
                    className="flex-1 flex items-center gap-3 text-left min-w-0"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-base font-bold text-(--ink) truncate">
                          {pattern.name}
                        </h2>
                        <Badge variant={pattern.status === 'PUBLISHED' ? 'success' : 'default'}>
                          {pattern.status}
                        </Badge>
                        <span className="text-xs text-(--mute)">
                          {qCount} {qCount === 1 ? 'question' : 'questions'}
                        </span>
                      </div>
                      {pattern.description && (
                        <p className="text-xs text-(--mute) mt-0.5 line-clamp-1">{pattern.description}</p>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditPattern(pattern)}
                      title="Edit pattern"
                      className="p-2 rounded-lg border border-(--line) text-(--mute) hover:text-(--ink) hover:bg-(--bg) transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePattern(pattern)}
                      title="Delete pattern"
                      className="p-2 rounded-lg border border-(--line) text-(--mute) hover:text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-(--line) bg-(--bg)/50 p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-(--mute) uppercase tracking-wider">
                        Pattern Questions
                      </span>
                      <button
                        type="button"
                        onClick={() => openCreateQuestion(pattern.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] hover:bg-[var(--brand-dark)] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Question
                      </button>
                    </div>

                    {loadingQuestions[pattern.id] ? (
                      <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="h-11 rounded-xl bg-(--panel) animate-pulse" />
                        ))}
                      </div>
                    ) : questions.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-(--line) p-6 text-center text-xs text-(--mute)">
                        No questions in this pattern yet. Click &ldquo;Add Question&rdquo; to create one.
                      </div>
                    ) : (
                      <div className="rounded-xl border border-(--line) bg-(--panel) overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-(--line) text-[11px] font-semibold uppercase tracking-wider text-(--mute)">
                              <th className="py-3 pl-4 pr-2 w-12">#</th>
                              <th className="py-3 px-3">Question</th>
                              <th className="py-3 px-3">Links</th>
                              <th className="py-3 px-3">Difficulty</th>
                              <th className="py-3 px-3">Status</th>
                              <th className="py-3 pl-3 pr-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-(--line)">
                            {questions.map((q, idx) => (
                              <tr key={q.id} className="hover:bg-(--bg)/60 transition-colors">
                                <td className="py-3 pl-4 pr-2 text-xs font-semibold text-(--mute)">{idx + 1}</td>
                                <td className="py-3 px-3 font-medium text-(--ink)">{q.title}</td>
                                <td className="py-3 px-3">
                                  <div className="flex items-center gap-2">
                                    {q.leetcodeUrl && (
                                      <a href={q.leetcodeUrl} target="_blank" rel="noreferrer" title="LeetCode">
                                        <PlatformIcon platform="leetcode" className="w-4 h-4" />
                                      </a>
                                    )}
                                    {q.gfgUrl && (
                                      <a href={q.gfgUrl} target="_blank" rel="noreferrer" title="GeeksforGeeks">
                                        <PlatformIcon platform="gfg" className="w-4 h-4" />
                                      </a>
                                    )}
                                    {q.youtubeUrl && (
                                      <a href={q.youtubeUrl} target="_blank" rel="noreferrer" title="YouTube">
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 px-3">
                                  <Badge
                                    variant={
                                      q.difficulty === 'EASY'
                                        ? 'success'
                                        : q.difficulty === 'HARD'
                                        ? 'danger'
                                        : 'warning'
                                    }
                                  >
                                    {q.difficulty}
                                  </Badge>
                                </td>
                                <td className="py-3 px-3 text-xs text-(--mute)">{q.status}</td>
                                <td className="py-3 pl-3 pr-4 text-right">
                                  <div className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => openEditQuestion(pattern.id, q)}
                                      className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink) hover:bg-(--bg)"
                                      title="Edit question"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteQuestion(pattern.id, q)}
                                      className="p-1.5 rounded-lg text-(--mute) hover:text-red-500 hover:bg-red-500/10"
                                      title="Delete question"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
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
                )}
              </Card>
            );
          })}
        </div>
      )}

      {patternModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-(--line) bg-(--panel) p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-(--ink)">
                {editingPattern ? 'Edit Pattern' : 'Add Pattern'}
              </h3>
              <button
                type="button"
                onClick={() => setPatternModalOpen(false)}
                className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePattern} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">Pattern Name</label>
                <input
                  type="text"
                  required
                  value={patternForm.name}
                  onChange={(e) => setPatternForm({ ...patternForm, name: e.target.value })}
                  className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">Description</label>
                <textarea
                  rows={3}
                  value={patternForm.description}
                  onChange={(e) => setPatternForm({ ...patternForm, description: e.target.value })}
                  className="w-full rounded-xl border border-(--line) bg-(--bg) p-3 text-sm text-(--ink)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">Display Order</label>
                  <input
                    type="number"
                    value={patternForm.displayOrder}
                    onChange={(e) =>
                      setPatternForm({ ...patternForm, displayOrder: Number(e.target.value) })
                    }
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">Status</label>
                  <select
                    value={patternForm.status}
                    onChange={(e) => setPatternForm({ ...patternForm, status: e.target.value })}
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPatternModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-(--line) text-xs font-semibold text-(--ink)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPattern}
                  className="px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-xs font-semibold text-white disabled:opacity-50"
                >
                  {savingPattern ? 'Saving...' : editingPattern ? 'Save Changes' : 'Create Pattern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {questionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-(--line) bg-(--panel) p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-(--ink)">
                {editingQuestion ? 'Edit Question' : 'Add Question to Pattern'}
              </h3>
              <button
                type="button"
                onClick={() => setQuestionModalOpen(false)}
                className="p-1.5 rounded-lg text-(--mute) hover:text-(--ink)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">Question Title</label>
                <input
                  type="text"
                  required
                  value={questionForm.title}
                  onChange={(e) => setQuestionForm({ ...questionForm, title: e.target.value })}
                  className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">Difficulty</label>
                  <select
                    value={questionForm.difficulty}
                    onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value })}
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">Status</label>
                  <select
                    value={questionForm.status}
                    onChange={(e) => setQuestionForm({ ...questionForm, status: e.target.value })}
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  >
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">Order</label>
                  <input
                    type="number"
                    value={questionForm.displayOrder}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, displayOrder: Number(e.target.value) })
                    }
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-(--mute) mb-1">LeetCode URL</label>
                <input
                  type="url"
                  value={questionForm.leetcodeUrl}
                  onChange={(e) => setQuestionForm({ ...questionForm, leetcodeUrl: e.target.value })}
                  className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">GFG URL</label>
                  <input
                    type="url"
                    value={questionForm.gfgUrl}
                    onChange={(e) => setQuestionForm({ ...questionForm, gfgUrl: e.target.value })}
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-(--mute) mb-1">YouTube URL</label>
                  <input
                    type="url"
                    value={questionForm.youtubeUrl}
                    onChange={(e) => setQuestionForm({ ...questionForm, youtubeUrl: e.target.value })}
                    className="w-full h-9 rounded-xl border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuestionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-(--line) text-xs font-semibold text-(--ink)"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuestion}
                  className="px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-xs font-semibold text-white disabled:opacity-50"
                >
                  {savingQuestion ? 'Saving...' : editingQuestion ? 'Save Changes' : 'Add Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
