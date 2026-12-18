'use client';

import { Crown, Flame, CheckCircle2, Medal } from 'lucide-react';
import LeaderboardAvatar from './LeaderboardAvatar';

const PODIUM_STYLES = {
  1: {
    badge: 'Rank #1',
    accentBorder: 'border-amber-300 dark:border-amber-500/40',
    accentBg: 'bg-gradient-to-b from-amber-50/80 to-[var(--panel)] dark:from-amber-500/10 dark:to-[var(--panel)]',
    medalBg: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    heightClass: 'md:-mt-4 md:pb-7',
  },
  2: {
    badge: 'Rank #2',
    accentBorder: 'border-slate-300 dark:border-slate-600/50',
    accentBg: 'bg-gradient-to-b from-slate-50/80 to-[var(--panel)] dark:from-slate-500/10 dark:to-[var(--panel)]',
    medalBg: 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300',
    heightClass: '',
  },
  3: {
    badge: 'Rank #3',
    accentBorder: 'border-orange-300 dark:border-orange-500/40',
    accentBg: 'bg-gradient-to-b from-orange-50/70 to-[var(--panel)] dark:from-orange-500/10 dark:to-[var(--panel)]',
    medalBg: 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300',
    heightClass: '',
  },
};

export default function ChampionsPodium({ top3, currentUserId, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-2">
        {[2, 1, 3].map((pos) => (
          <div
            key={pos}
            className={`rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 animate-pulse ${
              pos === 1 ? 'md:h-64' : 'md:h-56'
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-[var(--bg-secondary)] mx-auto mb-4" />
            <div className="h-4 w-32 bg-[var(--bg-secondary)] rounded mx-auto mb-2" />
            <div className="h-3 w-24 bg-[var(--bg-secondary)] rounded mx-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (!Array.isArray(top3) || top3.length === 0) {
    return null;
  }

  // Left: #2, Center: #1, Right: #3
  const ordered = [top3[1], top3[0], top3[2]].filter(Boolean);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-2">
      {ordered.map((student) => {
        const style = PODIUM_STYLES[student.rank] || PODIUM_STYLES[3];
        const isMe = currentUserId && student.id === currentUserId;

        return (
          <div
            key={student.id}
            className={`relative rounded-2xl border ${style.accentBorder} ${style.accentBg} ${style.heightClass} p-6 shadow-xs transition-all hover:shadow-md flex flex-col items-center text-center`}
          >
            <div className="flex items-center justify-between w-full mb-3">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${style.medalBg}`}
              >
                {student.rank === 1 ? (
                  <Crown className="w-3.5 h-3.5" />
                ) : (
                  <Medal className="w-3.5 h-3.5" />
                )}
                {style.badge}
              </span>
              {isMe && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--brand)] text-white">
                  You
                </span>
              )}
            </div>

            <LeaderboardAvatar
              name={student.name}
              url={student.avatarUrl}
              size={student.rank === 1 ? 'xl' : 'lg'}
              ringClass={
                student.rank === 1
                  ? 'ring-4 ring-amber-300/50 dark:ring-amber-500/30'
                  : 'ring-2 ring-[var(--line)]'
              }
            />

            <h3 className="mt-3 text-base font-bold text-[var(--ink)] line-clamp-1">
              {student.name}
            </h3>
            <p className="text-xs text-[var(--mute)] mt-0.5 line-clamp-1">
              {student.college || 'College not specified'}
            </p>

            <div className="mt-4 w-full pt-4 border-t border-[var(--line)] grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-sm font-bold text-[var(--brand)]">
                  {student.totalXp.toLocaleString()}
                </div>
                <div className="text-[11px] text-[var(--mute)]">XP</div>
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--ink)] flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)]" />
                  {student.solvedCount}
                </div>
                <div className="text-[11px] text-[var(--mute)]">Solved</div>
              </div>
              <div>
                <div className="text-sm font-bold text-[var(--ink)] flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  {student.streak}
                </div>
                <div className="text-[11px] text-[var(--mute)]">Streak</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
