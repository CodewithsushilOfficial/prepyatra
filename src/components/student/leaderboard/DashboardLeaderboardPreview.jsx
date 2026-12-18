'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Trophy, ArrowRight, Flame, CheckCircle2, RefreshCw } from 'lucide-react';
import LeaderboardAvatar from './LeaderboardAvatar';

export default function DashboardLeaderboardPreview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPreview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/student/leaderboard?period=all');
      if (!res.ok) throw new Error('Failed to load leaderboard preview');
      const json = await res.json();
      setData(json);
    } catch {
      setError('Unable to load leaderboard preview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  const myRank = data?.myRank || null;
  const top5 = Array.isArray(data?.top5) ? data.top5 : [];

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">Leaderboard</h2>
            <p className="text-xs text-[var(--mute)]">
              Your standing & top 5 learners
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/leaderboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:text-[var(--brand-dark)] transition-colors"
        >
          View Full Leaderboard
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-16 rounded-xl bg-[var(--bg-secondary)]" />
          <div className="h-12 rounded-xl bg-[var(--bg-secondary)]" />
          <div className="h-12 rounded-xl bg-[var(--bg-secondary)]" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--mute)]">{error}</span>
          <button
            type="button"
            onClick={loadPreview}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand)] hover:underline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myRank && (
            <div className="rounded-xl border border-[var(--brand-border)] bg-[var(--brand-light)] p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xl font-extrabold text-[var(--brand)]">
                  #{myRank.rank}
                </span>
                <div>
                  <div className="text-xs font-semibold text-[var(--ink)]">
                    Your Current Rank
                  </div>
                  <div className="text-[11px] text-[var(--mute)]">
                    Out of {data?.totalParticipants?.toLocaleString() || 0} students
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <div className="font-bold text-[var(--brand)]">
                  {myRank.totalXp.toLocaleString()} XP
                </div>
                <div className="flex items-center gap-1 font-medium text-[var(--ink)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)]" />
                  {myRank.solvedCount} solved
                </div>
                <div className="flex items-center gap-1 font-medium text-[var(--ink)]">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  {myRank.streak}d streak
                </div>
              </div>
            </div>
          )}

          <div className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] overflow-hidden">
            {top5.map((student) => {
              const isMe = myRank && student.id === myRank.id;
              return (
                <div
                  key={student.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 ${
                    isMe ? 'bg-[var(--brand-light)]' : 'bg-[var(--panel)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-[var(--mute)] w-6 shrink-0">
                      #{student.rank}
                    </span>
                    <LeaderboardAvatar
                      name={student.name}
                      url={student.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--ink)] truncate flex items-center gap-1.5">
                        <span className="truncate">{student.name}</span>
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--brand)] text-white shrink-0">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--mute)] truncate">
                        {student.college || 'College not specified'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-[var(--brand)]">
                      {student.totalXp.toLocaleString()} XP
                    </div>
                    <div className="text-[11px] text-[var(--mute)]">
                      {student.solvedCount} solved
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
