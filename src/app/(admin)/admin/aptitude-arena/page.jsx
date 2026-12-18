'use client';

import { useEffect, useState } from 'react';
import { Trophy, Plus, Trash2, Pencil } from 'lucide-react';
import TechLogo from '@/components/aptitude/TechLogo';

export default function AdminAptitudeArenaPage() {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [topicsData, setTopicsData] = useState({ categories: [], topics: [] });
  const [tests, setTests] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newTopic, setNewTopic] = useState({ name: '', categoryId: '', description: '' });
  const [newTest, setNewTest] = useState({ title: '', topicId: '', durationMinutes: 30, totalQuestions: 30, totalMarks: 60 });
  const [editItem, setEditItem] = useState(null); // { type: 'topic' | 'test' | 'question', data: {...} }

  async function loadAll() {
    setLoading(true);
    try {
      const [ov, tp, ts, qs] = await Promise.all([
        fetch('/api/admin/aptitude/overview').then((r) => r.json()),
        fetch('/api/admin/aptitude/topics').then((r) => r.json()),
        fetch('/api/admin/aptitude/tests').then((r) => r.json()),
        fetch('/api/admin/aptitude/questions').then((r) => r.json()),
      ]);
      setOverview(ov);
      setTopicsData(tp);
      setTests(ts.tests || []);
      setQuestions(qs.questions || []);
      if (tp.categories?.[0]?.id && !newTopic.categoryId) {
        setNewTopic((p) => ({ ...p, categoryId: tp.categories[0].id }));
      }
      if (tp.topics?.[0]?.id && !newTest.topicId) {
        setNewTest((p) => ({ ...p, topicId: tp.topics[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreateTopic(e) {
    e.preventDefault();
    const res = await fetch('/api/admin/aptitude/topics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTopic),
    });
    if (res.ok) {
      setNewTopic((p) => ({ ...p, name: '', description: '' }));
      loadAll();
    }
  }

  async function handleDeleteTopic(id) {
    if (!confirm('Delete this topic and all its tests/questions?')) return;
    await fetch(`/api/admin/aptitude/topics?id=${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleCreateTest(e) {
    e.preventDefault();
    const res = await fetch('/api/admin/aptitude/tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTest),
    });
    if (res.ok) {
      setNewTest((p) => ({ ...p, title: '' }));
      loadAll();
    }
  }

  async function handleDeleteTest(id) {
    if (!confirm('Delete this test?')) return;
    await fetch(`/api/admin/aptitude/tests?id=${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleDeleteQuestion(id) {
    if (!confirm('Delete this question?')) return;
    await fetch(`/api/admin/aptitude/questions?id=${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editItem) return;
    const url =
      editItem.type === 'topic'
        ? '/api/admin/aptitude/topics'
        : editItem.type === 'test'
        ? '/api/admin/aptitude/tests'
        : '/api/admin/aptitude/questions';
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editItem.data),
    });
    if (res.ok) {
      setEditItem(null);
      loadAll();
    }
  }

  const stats = overview?.stats || {};

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 space-y-6 text-[#F5F5F5]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="w-6 h-6 text-orange-500" /> Aptitude Arena Management
          </h1>
          <p className="text-sm text-muted-foreground">Manage categories, topics, timed mock tests, question bank, and student attempts.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#26282E] pb-3">
        {[
          ['overview', 'Overview'],
          ['topics', `Topics (${topicsData.topics?.length || 0})`],
          ['tests', `Tests (${tests.length})`],
          ['questions', `Question Bank (${stats.totalQuestions || questions.length})`],
          ['attempts', `Student Attempts (${stats.totalAttempts || 0})`],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-lg text-xs font-medium border border-[#26282E] transition ${tab === k ? 'bg-orange-600 text-white' : 'border hover:bg-muted/40'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl border border-[#26282E] bg-[#101010] animate-pulse" />
      ) : tab === 'overview' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['Total Topics', stats.totalTopics || 0],
              ['Total Tests', stats.totalTests || 0],
              ['Total Questions', stats.totalQuestions || 0],
              ['Total Attempts', stats.totalAttempts || 0],
              ['Published Tests', stats.publishedTests || 0],
              ['Draft Tests', stats.draftTests || 0],
              ['Avg Score', `${stats.avgScore || 0} / 60`],
              ['Avg Accuracy', `${stats.avgAccuracy || 0}%`],
            ].map(([label, val]) => (
              <div key={label} className="p-5 rounded-2xl border border-[#26282E] bg-[#101010]">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className="text-2xl font-bold mt-1">{val}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => setTab('topics')} className="px-4 py-2 rounded-lg bg-orange-600 text-white text-xs font-medium">+ Create Topic</button>
            <button onClick={() => setTab('tests')} className="px-4 py-2 rounded-lg border text-xs font-medium hover:bg-muted/40">+ Create Test</button>
            <button onClick={() => setTab('questions')} className="px-4 py-2 rounded-lg border text-xs font-medium hover:bg-muted/40">Manage Question Bank</button>
            <button onClick={() => setTab('attempts')} className="px-4 py-2 rounded-lg border text-xs font-medium hover:bg-muted/40">View Student Attempts</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
              <div className="p-4 border-b border-[#26282E] font-semibold text-sm">Recent Tests</div>
              <div className="divide-y divide-[#26282E]">
                {tests.slice(0, 6).map((t) => (
                  <div key={t.id} className="p-3.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium">{t.title}</div>
                      <div className="text-xs text-muted-foreground">{t.topic?.name} · {t.durationMinutes}m · {t._count?.testQuestions || t.totalQuestions} Qs</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${t.status === 'PUBLISHED' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
              <div className="p-4 border-b border-[#26282E] font-semibold text-sm">Recent Student Attempts</div>
              {(overview?.recentAttempts || []).length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground">No student attempts yet.</div>
              ) : tab === 'attempts' ? (
        <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="text-left p-3">Test</th>
                <th className="text-left p-3">Topic</th>
                <th className="text-left p-3">Score</th>
                <th className="text-left p-3">Accuracy</th>
                <th className="text-left p-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26282E]">
              {(overview?.recentAttempts || []).map((a) => (
                <tr key={a.id}>
                  <td className="p-3 font-medium">{a.attempt?.test?.title}</td>
                  <td className="p-3 text-muted-foreground">{a.attempt?.test?.topic?.name}</td>
                  <td className="p-3 font-semibold text-emerald-500">{a.score} / {a.maxMarks}</td>
                  <td className="p-3">{a.accuracy}%</td>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
                <div className="divide-y divide-[#26282E]">
                  {(overview?.recentAttempts || []).map((a) => (
                    <div key={a.id} className="p-3.5 flex items-center justify-between text-sm">
                      <div>
                        <div className="font-medium">{a.attempt?.test?.topic?.name} — {a.attempt?.test?.title}</div>
                        <div className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-emerald-500">{a.score}/{a.maxMarks}</div>
                        <div className="text-xs text-muted-foreground">{a.accuracy}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : tab === 'topics' ? (
        <div className="space-y-6">
          <form onSubmit={handleCreateTopic} className="p-4 rounded-2xl border border-[#26282E] bg-[#101010] grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div>
              <label className="text-xs text-muted-foreground">Topic Name</label>
              <input value={newTopic.name} onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })} required className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm" placeholder="e.g. React.js" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Category</label>
              <select value={newTopic.categoryId} onChange={(e) => setNewTopic({ ...newTopic, categoryId: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm">
                {(topicsData.categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Description</label>
              <input value={newTopic.description} onChange={(e) => setNewTopic({ ...newTopic, description: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm" placeholder="Short description" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Topic
            </button>
          </form>

          <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="text-left p-3">Topic</th>
                  <th className="text-left p-3">Category</th>
                  <th className="text-left p-3">Tests</th>
                  <th className="text-left p-3">Questions</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26282E]">
                {(topicsData.topics || []).map((t) => (
                  <tr key={t.id}>
                    <td className="p-3 font-medium flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-muted/40 border flex items-center justify-center shrink-0">
                        <TechLogo slug={t.slug} />
                      </span>
                      {t.name}
                    </td>
                    <td className="p-3 text-muted-foreground">{t.category?.name}</td>
                    <td className="p-3">{t._count?.tests || 0}</td>
                    <td className="p-3">{t._count?.questions || 0}</td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={async () => {
                          await fetch('/api/admin/aptitude/topics', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: t.id, status: t.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' }),
                          });
                          loadAll();
                        }}
                        className={`px-2 py-1 rounded text-xs font-medium ${t.status === 'PUBLISHED' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}
                        title="Toggle Publish"
                      >
                        {t.status}
                      </button>
                      <button
                        onClick={() => setEditItem({ type: 'topic', data: { id: t.id, name: t.name, description: t.description || '' } })}
                        className="p-1.5 text-[#A1A1AA] hover:text-[#F5F5F5] rounded-lg"
                        title="Edit Topic"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteTopic(t.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'tests' ? (
        <div className="space-y-6">
          <form onSubmit={handleCreateTest} className="p-4 rounded-2xl border border-[#26282E] bg-[#101010] grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div>
              <label className="text-xs text-muted-foreground">Test Title</label>
              <input value={newTest.title} onChange={(e) => setNewTest({ ...newTest, title: e.target.value })} required className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm" placeholder="Test 4" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Topic</label>
              <select value={newTest.topicId} onChange={(e) => setNewTest({ ...newTest, topicId: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm">
                {(topicsData.topics || []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Duration (mins)</label>
              <input type="number" value={newTest.durationMinutes} onChange={(e) => setNewTest({ ...newTest, durationMinutes: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Total Marks</label>
              <input type="number" value={newTest.totalMarks} onChange={(e) => setNewTest({ ...newTest, totalMarks: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Add Test
            </button>
          </form>

          <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="text-left p-3">Test</th>
                  <th className="text-left p-3">Topic</th>
                  <th className="text-left p-3">Duration</th>
                  <th className="text-left p-3">Questions</th>
                  <th className="text-left p-3">Attempts</th>
                  <th className="text-right p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#26282E]">
                {tests.map((t) => (
                  <tr key={t.id}>
                    <td className="p-3 font-medium">{t.title}</td>
                    <td className="p-3 text-muted-foreground">{t.topic?.name}</td>
                    <td className="p-3">{t.durationMinutes}m</td>
                    <td className="p-3">{t._count?.testQuestions || t.totalQuestions}</td>
                    <td className="p-3">{t._count?.attempts || 0}</td>
                    <td className="p-3 text-right space-x-1">
                      <button
                        onClick={async () => {
                          await fetch('/api/admin/aptitude/tests', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: t.id, status: t.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' }),
                          });
                          loadAll();
                        }}
                        className={`px-2 py-1 rounded text-xs font-medium ${t.status === 'PUBLISHED' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}
                      >
                        {t.status}
                      </button>
                      <button
                        onClick={() => setEditItem({ type: 'test', data: { id: t.id, title: t.title, durationMinutes: t.durationMinutes, totalMarks: t.totalMarks } })}
                        className="p-1.5 text-[#A1A1AA] hover:text-[#F5F5F5] rounded-lg"
                        title="Edit Test"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteTest(t.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'attempts' ? (
        <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="text-left p-3">Test</th>
                <th className="text-left p-3">Topic</th>
                <th className="text-left p-3">Score</th>
                <th className="text-left p-3">Accuracy</th>
                <th className="text-left p-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26282E]">
              {(overview?.recentAttempts || []).map((a) => (
                <tr key={a.id}>
                  <td className="p-3 font-medium">{a.attempt?.test?.title}</td>
                  <td className="p-3 text-muted-foreground">{a.attempt?.test?.topic?.name}</td>
                  <td className="p-3 font-semibold text-emerald-500">{a.score} / {a.maxMarks}</td>
                  <td className="p-3">{a.accuracy}%</td>
                  <td className="p-3 text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#26282E] bg-[#101010] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th className="text-left p-3">Question</th>
                <th className="text-left p-3">Topic</th>
                <th className="text-left p-3">Difficulty</th>
                <th className="text-left p-3">Answer</th>
                <th className="text-right p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26282E]">
              {questions.map((q) => (
                <tr key={q.id}>
                  <td className="p-3 max-w-md truncate">{q.questionText}</td>
                  <td className="p-3 text-muted-foreground">{q.topic?.name}</td>
                  <td className="p-3 text-xs">{q.difficulty}</td>
                  <td className="p-3 font-semibold">{q.correctOption}</td>
                  <td className="p-3 text-right space-x-1">
                    <button
                      onClick={() => setEditItem({
                        type: 'question',
                        data: {
                          id: q.id,
                          questionText: q.questionText,
                          optionA: q.optionA,
                          optionB: q.optionB,
                          optionC: q.optionC,
                          optionD: q.optionD,
                          correctOption: q.correctOption,
                          difficulty: q.difficulty,
                          explanation: q.explanation || '',
                        },
                      })}
                      className="p-1.5 text-[#A1A1AA] hover:text-[#F5F5F5] rounded-lg"
                      title="Edit Question"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteQuestion(q.id)} className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="max-w-lg w-full rounded-2xl border border-[#26282E] bg-[#101010] p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold capitalize">Edit {editItem.type}</h3>

            {editItem.type === 'topic' && (
              <>
                <div>
                  <label className="text-xs text-[#A1A1AA]">Topic Name</label>
                  <input required value={editItem.data.name} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, name: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                </div>
                <div>
                  <label className="text-xs text-[#A1A1AA]">Description</label>
                  <textarea rows={3} value={editItem.data.description} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, description: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                </div>
              </>
            )}

            {editItem.type === 'test' && (
              <>
                <div>
                  <label className="text-xs text-[#A1A1AA]">Test Title</label>
                  <input required value={editItem.data.title} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, title: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#A1A1AA]">Duration (mins)</label>
                    <input type="number" required value={editItem.data.durationMinutes} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, durationMinutes: Number(e.target.value) } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-[#A1A1AA]">Total Marks</label>
                    <input type="number" required value={editItem.data.totalMarks} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, totalMarks: Number(e.target.value) } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                  </div>
                </div>
              </>
            )}

            {editItem.type === 'question' && (
              <>
                <div>
                  <label className="text-xs text-[#A1A1AA]">Question Text</label>
                  <textarea rows={3} required value={editItem.data.questionText} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, questionText: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {['A', 'B', 'C', 'D'].map((k) => (
                    <div key={k}>
                      <label className="text-xs text-[#A1A1AA]">Option {k}</label>
                      <input required value={editItem.data[`option${k}`]} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, [`option${k}`]: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-[#A1A1AA]">Correct Option</label>
                    <select value={editItem.data.correctOption} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, correctOption: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm">
                      {['A', 'B', 'C', 'D'].map((k) => <option key={k} value={k}>{k}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-[#A1A1AA]">Difficulty</label>
                    <select value={editItem.data.difficulty} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, difficulty: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm">
                      {['EASY', 'MEDIUM', 'HARD'].map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-[#A1A1AA]">Explanation</label>
                  <textarea rows={2} value={editItem.data.explanation} onChange={(e) => setEditItem({ ...editItem, data: { ...editItem.data, explanation: e.target.value } })} className="w-full mt-1 px-3 py-2 rounded-lg border border-[#26282E] bg-[#080808] text-sm" />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditItem(null)} className="px-4 py-2 rounded-lg border border-[#26282E] text-xs font-medium">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-xs font-medium">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
