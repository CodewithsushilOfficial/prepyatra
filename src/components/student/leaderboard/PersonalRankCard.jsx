'use client';

import Link from 'next/link';
import { Award, ArrowRight, Flame, CheckCircle2, Sparkles } from 'lucide-react';

export default function PersonalRankCard({
  myRank,
  nextRank,
  xpToNextRank,
  progressToNextRank,
  totalParticipants,
  loading,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 animate-pulse">
        <div className="h-5 w-32 bg-[var(--bg-secondary)] rounded mb-4" />
        <div className="h-10 w-24 bg-[var(--bg-secondary)] rounded mb-4" />
        <div className="h-3 w-full bg-[var(--bg-secondary)] rounded mb-2" />
        <div className="h-3 w-2/3 bg-[var(--bg-secondary)] rounded" />
      </div>
    );
  }

  if (!myRank) {
    return null;
  }

  const isChampion = myRank.rank === 1;

  return (
    <div className="rounded-2xl border border-[var(--brand-border)] bg-[var(--panel)] p-6 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Your Ranking</h2>
            <p className="text-xs text-[var(--mute)]">
              Out of {totalParticipants?.toLocaleString() || 0} students
            </p>
          </div>
        </div>
        <span className="text-2xl font-extrabold text-[var(--brand)]">
          #{myRank.rank}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3 text-center">
          <div className="text-base font-bold text-[var(--ink)]">
            {myRank.totalXp.toLocaleString()} XP
          </div>
          <div className="text-[11px] text-[var(--mute)] mt-0.5">Total XP</div>
        </div>
        <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3 text-center">
          <div className="text-base font-bold text-[var(--ink)] flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)]" />
            {myRank.solvedCount}
          </div>
          <div className="text-[11px] text-[var(--mute)] mt-0.5">
            {myRank.solvedCount === 1 ? 'Question Solved' : 'Questions Solved'}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--bg)] border border-[var(--line)] p-3 text-center">
          <div className="text-base font-bold text-[var(--ink)] flex items-center justify-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            {myRank.streak}
          </div>
          <div className="text-[11px] text-[var(--mute)] mt-0.5">
            {myRank.streak === 1 ? 'Day Streak' : 'Day Streak'}
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--line)]">
        {isChampion ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand)] bg-[var(--brand-light)] px-3 py-2.5 rounded-xl">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>You are currently #1 on the leaderboard!</span>
          </div>
        ) : nextRank ? (
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium text-[var(--ink)]">
                Next Rank: <span className="text-[var(--brand)] font-bold">#{nextRank.rank}</span>
              </span>
              <span className="text-[var(--mute)] font-medium">
                {xpToNextRank.toLocaleString()} XP to catch up
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--brand)] transition-all duration-300"
                style={{ width: `${progressToNextRank || 0}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <Link
        href="/dashboard"
        className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-dark)] text-white text-sm font-semibold py-2.5 px-4 transition-colors"
      >
        View My Progress
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
