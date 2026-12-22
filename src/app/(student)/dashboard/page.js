'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLeaderboardPreview from '@/components/student/leaderboard/DashboardLeaderboardPreview';
import {
  CheckCircle2,
  Flame,
  Trophy,
  Target,
  ArrowRight,
  BookOpen,
  Clock,
  Bookmark,
  CalendarDays,
  Sparkles,
  History,
} from 'lucide-react';
import { Card, Badge, ProgressBar } from '@/components/shared/ui';
import ActivityHeatmap from '@/components/student/dashboard/ActivityHeatmap';
import StreakCalendar from '@/components/student/dashboard/StreakCalendar';
import SkillAnalysisSection from '@/components/student/dashboard/SkillAnalysisSection';

export default function StudentDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/analytics/student')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load dashboard');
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

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 rounded-xl border border-(--line) bg-(--panel)" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl border border-(--line) bg-(--panel)" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-xl border border-(--line) bg-(--panel)" />
          <div className="h-64 rounded-xl border border-(--line) bg-(--panel)" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-semibold text-(--danger)">{error}</p>
        <p className="text-xs text-(--mute) mt-1">Please refresh the page or try again.</p>
      </Card>
    );
  }

  const user = data?.user || { name: 'Student' };
  const stats = data?.stats || {
    totalQuestions: 0,
    solvedCount: 0,
    remainingCount: 0,
    bookmarkedCount: 0,
    completionPercentage: 0,
    currentStreak: 0,
    longestStreak: 0,
    activeDays: 0,
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const continueHref = data?.lastPosition?.sheetSlug
    ? `/dashboard/dsa-sheets/${data.lastPosition.sheetSlug}`
    : '/dashboard/dsa-sheets';

  return (
    <div className="space-y-6">
      {/* A. Welcome Section */}
      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-(--mute)">{todayFormatted}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-(--ink) mt-1">
            Welcome back, {user.name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="text-sm text-(--mute) mt-1">
            Your preparation journey continues. Keep learning and stay consistent.
          </p>
        </div>

        <Link
          href={continueHref}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white font-semibold text-xs px-4 py-2.5 transition-colors shrink-0"
        >
          <BookOpen className="h-4 w-4" />
          Continue Learning
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Card>

      {/* B. Performance Statistics (8 Metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Questions" value={stats.totalQuestions} icon={BookOpen} />
        <StatCard label="Questions Solved" value={stats.solvedCount} icon={CheckCircle2} highlight="pri" />
        <StatCard label="Remaining" value={stats.remainingCount} icon={Clock} />
        <StatCard label="Bookmarked" value={stats.bookmarkedCount} icon={Bookmark} />
        <StatCard label="Completion" value={`${stats.completionPercentage}%`} icon={Target} highlight="pri" />
        <StatCard label="Current Streak" value={`${stats.currentStreak}d`} icon={Flame} highlight="sun" />
        <StatCard label="Longest Streak" value={`${stats.longestStreak}d`} icon={Trophy} highlight="sun" />
        <StatCard label="Active Days" value={stats.activeDays} icon={CalendarDays} />
      </div>

      {/* C. Activity Graph & D. Streak Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ActivityHeatmap dailyActivities={data?.dailyActivities || []} />
        </div>
        <StreakCalendar
          dailyActivities={data?.dailyActivities || []}
          currentStreak={stats.currentStreak}
          longestStreak={stats.longestStreak}
          todayKey={data?.todayKey}
        />
      </div>

      {/* E. Skill Analysis & F. Category Breakdown */}
      <SkillAnalysisSection skillAnalysis={data?.skillAnalysis || []} />

      {/* G. Recommended for You & H. Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-(--pri)" />
              <h2 className="font-display text-base font-bold text-(--ink)">
                Recommended for You
              </h2>
            </div>
            <Link href="/dashboard/dsa-sheets" className="text-xs text-(--pri-t) hover:underline">
              View all
            </Link>
          </div>

          {!data?.recommendations?.length ? (
            <p className="text-xs text-(--mute) py-6 text-center">
              No published sheets available yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recommendations.map((sheet) => (
                <Link
                  key={sheet.id}
                  href={`/dashboard/dsa-sheets/${sheet.slug}`}
                  className="block rounded-lg border border-(--line) bg-(--bg-secondary)/50 p-3.5 hover:border-(--pri)/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-(--ink) truncate">{sheet.title}</span>
                    <span className="text-[11px] font-semibold text-(--pri-t) shrink-0">
                      {sheet.percentage}%
                    </span>
                  </div>
                  <ProgressBar value={sheet.percentage} className="mb-1.5" />
                  <p className="text-[11px] text-(--mute)">
                    {sheet.completedQuestions} / {sheet.totalQuestions} questions solved
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-(--sun)" />
              <h2 className="font-display text-base font-bold text-(--ink)">Recent Activity</h2>
            </div>
            <Link href="/dashboard/activity" className="text-xs text-(--pri-t) hover:underline">
              Full history
            </Link>
          </div>

          {!data?.recentActivity?.length ? (
            <p className="text-xs text-(--mute) py-6 text-center">
              No recent activity yet. Start solving questions to see your progress here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-(--line) bg-(--bg-secondary)/40 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-(--ink) truncate">{item.title}</p>
                    <p className="text-[11px] text-(--mute) truncate">{item.subtitle}</p>
                  </div>
                  <Badge
                    variant={
                      item.type === 'SOLVED'
                        ? 'primary'
                        : item.type === 'BOOKMARKED'
                        ? 'warning'
                        : 'default'
                    }
                  >
                    {item.type}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Leaderboard Preview */}
      <DashboardLeaderboardPreview />
    </div>
  );
}

function StatCard({ label, value, icon: Icon, highlight }) {
  const iconColor =
    highlight === 'pri'
      ? 'text-(--pri)'
      : highlight === 'sun'
      ? 'text-(--sun)'
      : 'text-(--mute)';

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-medium text-(--mute)">{label}</span>
        <Icon className={`h-4 w-4 ${iconColor}`} />
      </div>
      <p className="font-display text-2xl font-extrabold text-(--ink)">{value}</p>
    </Card>
  );
}
