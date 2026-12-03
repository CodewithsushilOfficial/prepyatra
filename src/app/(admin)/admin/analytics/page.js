'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Users, HelpCircle, CheckCircle2, FileSpreadsheet } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const health = data?.contentHealth || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Platform Analytics</h1>
        <p className="text-sm text-[#A1A1AA] mt-1">
          Real-time database metrics across content, questions, and student engagement.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border border-[#27272A] bg-[#0D0D0D]" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Total Students" value={stats.totalStudents ?? 0} icon={Users} />
            <MetricCard label="Active Students" value={stats.activeStudents ?? 0} icon={CheckCircle2} />
            <MetricCard label="Total Sheets" value={stats.totalSheets ?? 0} icon={FileSpreadsheet} />
            <MetricCard label="Total Questions" value={stats.totalQuestions ?? 0} icon={HelpCircle} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-4 w-4 text-[#22C55E]" />
                <h2 className="text-base font-bold text-white">Question Publishing Breakdown</h2>
              </div>
              <div className="space-y-3 text-xs">
                <Row label="Published Questions" value={stats.publishedQuestions ?? 0} />
                <Row label="Draft Questions" value={stats.draftQuestions ?? 0} />
                <Row label="Questions Missing External Links" value={health.questionsMissingLinks ?? 0} />
              </div>
            </div>

            <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
              <h2 className="text-base font-bold text-white mb-4">Hierarchy & Learning Coverage</h2>
              <div className="space-y-3 text-xs">
                <Row label="Total Sections" value={stats.totalSections ?? 0} />
                <Row label="Total Topics" value={stats.totalTopics ?? 0} />
                <Row label="Total Subtopics" value={stats.totalSubtopics ?? 0} />
                <Row label="Total Playlists" value={stats.totalPlaylists ?? 0} />
                <Row label="Total Resources" value={stats.totalResources ?? 0} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#27272A] bg-[#0D0D0D] p-5">
      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
        <span>{label}</span>
        <Icon className="h-4 w-4 text-[#22C55E]" />
      </div>
      <p className="mt-3 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[#27272A] last:border-b-0">
      <span className="text-[#A1A1AA]">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}
