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
    </div>
  );
}
