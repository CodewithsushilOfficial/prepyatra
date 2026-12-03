'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { TrendingUp, CheckCircle2, Clock, Bookmark, ArrowRight } from 'lucide-react';
import { PageHeader, Card, ProgressBar, CardGridSkeleton, EmptyState } from '@/components/shared/ui';

export default function MyProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/student')
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="My Progress" description="Track your completion across sheets and categories." />
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  const stats = data?.stats || {};
  const skills = data?.skillAnalysis || [];
  const sheets = data?.recommendations || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Progress"
        description="Detailed breakdown of your solved questions, category mastery, and sheet progress."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-(--mute)">Solved</span>
            <CheckCircle2 className="h-4 w-4 text-(--pri)" />
          </div>
          <p className="font-display text-2xl font-extrabold text-(--ink)">{stats.solvedCount || 0}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-(--mute)">Remaining</span>
            <Clock className="h-4 w-4 text-(--mute)" />
          </div>
          <p className="font-display text-2xl font-extrabold text-(--ink)">{stats.remainingCount || 0}</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-(--mute)">Completion</span>
            <TrendingUp className="h-4 w-4 text-(--pri)" />
          </div>
          <p className="font-display text-2xl font-extrabold text-(--ink)">
            {stats.completionPercentage || 0}%
          </p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-(--mute)">Bookmarked</span>
            <Bookmark className="h-4 w-4 text-(--sun)" />
          </div>
          <p className="font-display text-2xl font-extrabold text-(--ink)">
            {stats.bookmarkedCount || 0}
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-display text-base font-bold text-(--ink) mb-4">Category Progress</h2>
        {skills.length === 0 ? (
          <EmptyState title="No categories yet" description="Published categories will appear here." />
        ) : (
          <div className="space-y-4">
            {skills.map((cat) => (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-(--ink)">{cat.name}</span>
                  <span className="text-(--mute)">
                    {cat.completed} / {cat.available} ({cat.percentage}%)
                  </span>
                </div>
                <ProgressBar value={cat.percentage} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-base font-bold text-(--ink) mb-4">Sheet-wise Progress</h2>
        {sheets.length === 0 ? (
          <EmptyState title="No sheets available" description="Start a DSA sheet to track your progress." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sheets.map((s) => (
              <Link
                key={s.id}
                href={`/dashboard/dsa-sheets/${s.slug}`}
                className="rounded-xl border border-(--line) bg-(--bg-secondary)/40 p-4 hover:border-(--pri)/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-bold text-(--ink) truncate">{s.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-(--mute) shrink-0" />
                </div>
                <ProgressBar value={s.percentage} className="mb-2" />
                <p className="text-xs text-(--mute)">
                  {s.completedQuestions} / {s.totalQuestions} solved ({s.percentage}%)
                </p>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
