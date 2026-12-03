'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  FileSpreadsheet,
  ListTree,
  BookOpen,
  FileText,
  HelpCircle,
  CheckCircle2,
  FileEdit,
  FolderKanban,
  PlaySquare,
  Clock,
  Upload,
  Plus,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Failed to load analytics');
        }
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const stats = data?.stats || {};
  const health = data?.contentHealth || {};
  const recentContent = data?.recentContent || {};
  const recentStudent = data?.recentStudentActivity || {};

  const statCards = [
    { label: 'Total Students', value: stats.totalStudents ?? 0, icon: Users, href: '/admin/users' },
    { label: 'Active Students', value: stats.activeStudents ?? 0, icon: UserCheck, href: '/admin/users' },
    { label: 'Total Sheets', value: stats.totalSheets ?? 0, icon: FileSpreadsheet, href: '/admin/sheets' },
    { label: 'Total Sections', value: stats.totalSections ?? 0, icon: ListTree, href: '/admin/sections' },
    { label: 'Total Topics', value: stats.totalTopics ?? 0, icon: BookOpen, href: '/admin/topics' },
    { label: 'Total Subtopics', value: stats.totalSubtopics ?? 0, icon: FileText, href: '/admin/subtopics' },
    { label: 'Total Questions', value: stats.totalQuestions ?? 0, icon: HelpCircle, href: '/admin/questions' },
    { label: 'Published Questions', value: stats.publishedQuestions ?? 0, icon: CheckCircle2, href: '/admin/questions', accent: 'text-[#22C55E]' },
    { label: 'Draft Questions', value: stats.draftQuestions ?? 0, icon: FileEdit, href: '/admin/questions', accent: 'text-[#F59E0B]' },
    { label: 'Total Resources', value: stats.totalResources ?? 0, icon: FolderKanban, href: '/admin/resources/roles' },
    { label: 'Total Playlists', value: stats.totalPlaylists ?? 0, icon: PlaySquare, href: '/admin/playlists' },
    { label: 'Pending Imports', value: stats.pendingImports ?? 0, icon: Clock, href: '/admin/import/history', accent: 'text-[#F59E0B]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            PrepYatra Control Center
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Manage learning content, questions, students and platform performance from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/sheets"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-black px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Create New Sheet
          </Link>
          <Link
            href="/admin/questions/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#0D0D0D] hover:border-[#22C55E] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-[#22C55E]" />
            Add New Question
          </Link>
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#0D0D0D] hover:border-[#22C55E] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <Upload className="h-3.5 w-3.5 text-[#22C55E]" />
            Import CSV
          </Link>
          <Link
            href="/admin/topics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#0D0D0D] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-white px-3 py-2 text-xs font-medium transition-colors"
          >
            Create Topic
          </Link>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27272A] bg-[#0D0D0D] hover:border-[#3F3F46] text-[#A1A1AA] hover:text-white px-3 py-2 text-xs font-medium transition-colors"
          >
            Manage Students
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 animate-pulse">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl border border-[#27272A] bg-[#0D0D0D]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-xl border border-[#27272A] bg-[#0D0D0D] p-4 hover:border-[#22C55E]/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#A1A1AA] group-hover:text-white transition-colors">
                    {card.label}
                  </span>
                  <Icon className={`h-4 w-4 ${card.accent || 'text-[#22C55E]'}`} />
                </div>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white">{card.value}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#52525B] group-hover:text-[#22C55E] transition-colors" />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
            <h2 className="text-base font-bold text-white">Content Health</h2>
          </div>
          <div className="space-y-3 text-sm">
            <HealthRow label="Sheets without questions" value={health.sheetsWithoutQuestions ?? 0} />
            <HealthRow label="Topics without questions" value={health.topicsWithoutQuestions ?? 0} />
            <HealthRow label="Questions missing external links" value={health.questionsMissingLinks ?? 0} />
            <HealthRow label="Draft questions pending publish" value={health.draftQuestions ?? 0} />
          </div>
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
          <h2 className="text-base font-bold text-white mb-4">Recently Updated Questions</h2>
          {(recentContent.questions || []).length === 0 ? (
            <p className="text-xs text-[#A1A1AA]">No questions found yet.</p>
          ) : (
            <div className="divide-y divide-[#27272A]">
              {recentContent.questions.map((q) => (
                <div key={q.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="text-white font-medium truncate">{q.title}</span>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-semibold ${
                      q.status === 'PUBLISHED'
                        ? 'bg-[#22C55E]/15 text-[#22C55E]'
                        : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white">Recent Student Activity</h2>
            <span className="text-xs text-[#22C55E] font-semibold">
              {recentStudent.totalSolvedProgress ?? 0} solved
            </span>
          </div>
          {(recentStudent.registrations || []).length === 0 ? (
            <p className="text-xs text-[#A1A1AA]">No student registrations yet.</p>
          ) : (
            <div className="divide-y divide-[#27272A]">
              {recentStudent.registrations.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="text-white font-medium truncate">{s.name}</p>
                    <p className="text-[#A1A1AA] truncate text-[11px]">{s.email}</p>
                  </div>
                  <span className="text-[11px] text-[#A1A1AA] shrink-0">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Recent Admin Activity Logs</h2>
          <Link href="/admin/activity-logs" className="text-xs text-[#22C55E] hover:underline">
            View all
          </Link>
        </div>
        {(data?.recentLogs || []).length === 0 ? (
          <p className="text-xs text-[#A1A1AA]">No admin activity recorded yet.</p>
        ) : (
          <div className="divide-y divide-[#27272A]">
            {data.recentLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div>
                  <span className="font-semibold text-[#22C55E]">{log.action}</span>
                  <span className="text-[#A1A1AA]"> on {log.entityType}</span>
                </div>
                <span className="text-[#A1A1AA]">
                  {log.admin?.name || 'System'} · {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function HealthRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-[#27272A] last:border-b-0">
      <span className="text-[#A1A1AA] text-xs">{label}</span>
      <span
        className={`px-2 py-0.5 rounded text-xs font-semibold ${
          value > 0 ? 'bg-[#F59E0B]/15 text-[#F59E0B]' : 'bg-[#22C55E]/15 text-[#22C55E]'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
