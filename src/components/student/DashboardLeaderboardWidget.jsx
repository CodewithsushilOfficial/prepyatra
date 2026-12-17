'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy, Crown, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/shared/ui';

export default function DashboardLeaderboardWidget() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/student/leaderboard?period=all')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => setData(json))
      .catch(() => {});
  }, []);

  const top3 = data?.top3 || [];
  const myRank = data?.myRank || null;

  if (!data || top3.length === 0) return null;

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-400" />
          <h2 className="font-display text-base font-bold text-(--ink)">Top Performers</h2>
        </div>
        <Link
          href="/dashboard/leaderboard"
          className="inline-flex items-center gap-1 text-xs font-semibold text-(--pri-t) hover:underline"
        >
          View Complete Leaderboard
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {top3.map((s) => (
          <div
            key={s.id}
            className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
              s.rank === 1
                ? 'border-amber-400/50 bg-amber-500/5'
                : 'border-(--line) bg-(--bg-secondary)/40'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xs font-mono font-bold text-amber-400 shrink-0">
                {s.rank === 1 ? <Crown className="h-4 w-4" /> : `#${s.rank}`}
              </span>
              <div className="min-w-0">
                <p className="font-display text-xs font-bold text-(--ink) truncate">{s.name}</p>
                <p className="text-[11px] text-(--mute) inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  {s.solvedCount} Solved
                </p>
              </div>
            </div>
            <span className="font-display text-xs font-extrabold text-(--pri-t) shrink-0">
              {s.totalXp} XP
            </span>
          </div>
        ))}
      </div>

      {myRank && (
        <div className="pt-2 border-t border-(--line)/60 flex items-center justify-between text-xs">
          <span className="text-(--mute)">
            Your Rank: <strong className="text-(--ink)">#{myRank.rank}</strong> ({myRank.totalXp} XP)
          </span>
          {myRank.rank > 1 && (
            <span className="text-(--pri-t) font-medium">
              {myRank.xpToNextRank} XP to next rank
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
