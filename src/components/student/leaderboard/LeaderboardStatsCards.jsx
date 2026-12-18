'use client';

import { Users, CheckCircle2, Trophy, Flame } from 'lucide-react';

export default function LeaderboardStatsCards({ stats, loading }) {
  const cards = [
    {
      label: 'Total Participants',
      value: stats?.totalParticipants ?? 0,
      suffix: '',
      icon: Users,
    },
    {
      label: 'Total Questions Solved',
      value: stats?.totalSolved ?? 0,
      suffix: '',
      icon: CheckCircle2,
    },
    {
      label: 'Top Performer',
      value: stats?.topScore ?? 0,
      suffix: ' XP',
      icon: Trophy,
    },
    {
      label: 'Highest Current Streak',
      value: stats?.highestStreak ?? 0,
      suffix: stats?.highestStreak === 1 ? ' Day' : ' Days',
      icon: Flame,
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 animate-pulse"
          >
            <div className="h-4 w-28 bg-[var(--bg-secondary)] rounded mb-3" />
            <div className="h-8 w-20 bg-[var(--bg-secondary)] rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--mute)] uppercase tracking-wider">
                {card.label}
              </span>
              <div className="w-9 h-9 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-[var(--ink)] tracking-tight">
              {Number(card.value).toLocaleString()}
              {card.suffix && (
                <span className="text-sm font-semibold text-[var(--mute)] ml-0.5">
                  {card.suffix}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
