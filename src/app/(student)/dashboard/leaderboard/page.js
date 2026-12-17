'use client';

import { useEffect, useState } from 'react';
import { Trophy, Crown, Flame, CheckCircle2, Sparkles } from 'lucide-react';
import { PageHeader, Card, EmptyState, CardGridSkeleton } from '@/components/shared/ui';

const PERIODS = [
  { id: 'all', label: 'All Time' },
  { id: 'month', label: 'This Month' },
  { id: 'week', label: 'This Week' },
  { id: 'today', label: 'Today' },
];

function Avatar({ name, url, size = 'md' }) {
  const dims = size === 'lg' ? 'h-16 w-16 text-xl' : 'h-9 w-9 text-xs';
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className={`${dims} rounded-full object-cover border border-(--line)`}
      />
    );
  }
  const initials = (name || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className={`${dims} rounded-full bg-(--pri)/15 text-(--pri) font-display font-bold flex items-center justify-center border border-(--pri)/30 shrink-0`}
    >
      {initials}
    </div>
  );
}

export default function StudentLeaderboardPage() {
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`/api/student/leaderboard?period=${period}`)
      .then((res) => res.json())
      .then((json) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const top3 = data?.top3 || [];
  const top10 = data?.top10 || [];
  const myRank = data?.myRank || null;

  // Order podium: #2 (left), #1 (center), #3 (right)
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <PageHeader
          title="PrepYatra Leaderboard"
          description="Compete. Practice. Improve. Earn XP from Easy (+5), Medium (+10), Hard (+15) questions and daily streaks."
        />

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-(--line) bg-(--panel) p-1.5 shrink-0">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setLoading(true);
                setPeriod(p.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                period === p.id
                  ? 'bg-(--pri) text-black'
                  : 'text-(--mute) hover:text-(--ink)'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : top3.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No rankings available yet"
          description="Start solving questions to enter the leaderboard!"
        />
      ) : (
        <>
          {/* Top 3 Champions Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {podiumOrder.map((student) => {
              const isFirst = student.rank === 1;
              const isSecond = student.rank === 2;
              const accent = isFirst
                ? 'border-amber-400/60 bg-gradient-to-b from-amber-500/10 to-(--panel) md:-translate-y-3'
                : isSecond
                  ? 'border-zinc-400/50 bg-gradient-to-b from-zinc-400/10 to-(--panel)'
                  : 'border-orange-500/40 bg-gradient-to-b from-orange-500/10 to-(--panel)';
              const badgeColor = isFirst
                ? 'text-amber-400'
                : isSecond
                  ? 'text-zinc-300'
                  : 'text-orange-400';

              return (
                <Card
                  key={student.id}
                  className={`p-6 text-center flex flex-col items-center gap-3 transition-transform hover:scale-[1.01] ${accent}`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-extrabold">
                    {isFirst ? (
                      <Crown className="h-5 w-5 text-amber-400" />
                    ) : (
                      <Trophy className={`h-4 w-4 ${badgeColor}`} />
                    )}
                    <span className={badgeColor}>#{student.rank}</span>
                  </div>

                  <Avatar name={student.name} url={student.avatarUrl} size="lg" />

                  <div>
                    <h3 className="font-display text-base font-bold text-(--ink)">
                      {student.name}
                    </h3>
                    {student.college && (
                      <p className="text-xs text-(--mute) mt-0.5 line-clamp-1">
                        {student.college}
                      </p>
                    )}
                  </div>

                  <div className="font-display text-2xl font-extrabold text-(--pri-t)">
                    {student.totalXp.toLocaleString()} <span className="text-xs font-semibold">XP</span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-(--mute) pt-2 border-t border-(--line)/60 w-full justify-center">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      {student.solvedCount} Solved
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-orange-400" />
                      {student.streak}d Streak
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Top 10 Performers (#4 - #13) */}
          {top10.length > 0 && (
            <Card className="overflow-hidden">
              <div className="px-5 py-3.5 border-b border-(--line) flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-(--ink)">Top Performers</h2>
                <span className="text-xs text-(--mute)">
                  {data?.totalParticipants || 0} Active Students
                </span>
              </div>

              <div className="divide-y divide-(--line)">
                {top10.map((s) => {
                  const isMe = myRank?.id === s.id;
                  return (
                    <div
                      key={s.id}
                      className={`px-5 py-3.5 flex items-center justify-between gap-4 ${
                        isMe ? 'bg-(--pri)/10' : 'hover:bg-(--bg-secondary)/40'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-8 text-xs font-mono font-bold text-(--mute)">
                          #{s.rank}
                        </span>
                        <Avatar name={s.name} url={s.avatarUrl} />
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-(--ink) truncate">
                            {s.name} {isMe && <span className="text-xs text-(--pri-t)">(You)</span>}
                          </p>
                          {s.college && (
                            <p className="text-xs text-(--mute) truncate">{s.college}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-5 shrink-0 text-xs">
                        <span className="hidden sm:inline-flex items-center gap-1 text-(--mute)">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                          {s.solvedCount}
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1 text-(--mute)">
                          <Flame className="h-3.5 w-3.5 text-orange-400" />
                          {s.streak}d
                        </span>
                        <span className="font-display text-sm font-bold text-(--ink)">
                          {s.totalXp.toLocaleString()} XP
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Personal Performance Card */}
          {myRank && (
            <Card className="p-5 border-(--pri)/40 bg-(--pri)/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-(--pri) text-black font-display font-extrabold text-lg flex items-center justify-center shrink-0">
                  #{myRank.rank}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-(--pri-t)">
                    Your Ranking
                  </p>
                  <p className="font-display text-lg font-bold text-(--ink)">
                    {myRank.totalXp.toLocaleString()} XP · {myRank.solvedCount} Questions Solved
                  </p>
                  <p className="text-xs text-(--mute) mt-0.5 inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-(--pri)" />
                    {myRank.rank === 1
                      ? "You're at #1! Keep defending your crown."
                      : `Earn ${myRank.xpToNextRank} more XP to overtake the next student!`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-(--mute) shrink-0">
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-4 w-4 text-orange-400" />
                  {myRank.streak} Day Streak
                </span>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
