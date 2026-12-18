'use client';

import { useEffect, useState } from 'react';
import { LeaderboardCard } from '@/components/ui/leaderboard-card';

export default function StudentLeaderboardPage() {
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState({ rankings: [], myRank: null, totalParticipants: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/student/leaderboard?period=${period}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [period]);

  const podium = Array.isArray(data?.top3) ? data.top3 : [];
  const remaining = Array.isArray(data?.top10) ? data.top10 : [];
  const seen = new Set();
  const allStudents = [...podium, ...remaining].filter((s) => {
    if (!s?.id || seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <LeaderboardCard
        title={period === 'week' ? 'Weekly Leaderboard' : period === 'month' ? 'Monthly Leaderboard' : 'PrepYatra Leaderboard'}
        subtitle={`${data.totalParticipants || 0} active students · Earn XP from Easy (+5), Medium (+10), Hard (+15) questions & daily streaks`}
        rankings={allStudents}
        currentUserId={data.myRank?.id || null}
        period={period}
        onPeriodChange={setPeriod}
        loading={loading}
      />
      {data.myRank && (
        <div className="rounded-[15px] border border-emerald-500/40 bg-[#101010] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">Your Current Rank</div>
            <div className="text-2xl font-bold text-[#F5F5F5] mt-1">
              #{data.myRank.rank} <span className="text-base font-normal text-[#A1A1AA]">· {data.myRank.totalXp.toLocaleString()} XP</span>
            </div>
            <div className="text-xs text-[#A1A1AA] mt-1">
              {data.myRank.solvedCount || 0} Questions Solved · 🔥 {data.myRank.streak || 0} Day Streak
            </div>
          </div>
          {data.myRank.xpToNextRank > 0 && (
            <div className="px-4 py-2 rounded-xl border border-[#26282E] bg-[#080808] text-xs text-[#A1A1AA]">
              <strong className="text-[#F5F5F5]">{data.myRank.xpToNextRank} XP</strong> to next rank
            </div>
          )}
        </div>
      )}
    </div>
  );
}
