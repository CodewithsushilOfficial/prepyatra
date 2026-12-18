'use client';

import { Flame, CheckCircle2, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import LeaderboardAvatar from './LeaderboardAvatar';

export default function RankingTable({
  items,
  currentUserId,
  loading,
  showAll,
  onToggleShowAll,
  search,
  onSearchChange,
  page,
  totalPages,
  total,
  onPageChange,
}) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-5 sm:p-6 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[var(--ink)]">Student Rankings</h2>
          <p className="text-xs text-[var(--mute)] mt-0.5">
            Discover where every learner stands.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--mute)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search student or college..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 text-xs rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--mute)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/30 focus:border-[var(--brand)]"
            />
          </div>

          <button
            type="button"
            onClick={onToggleShowAll}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-secondary)] text-[var(--ink)] transition-colors whitespace-nowrap"
          >
            {showAll ? 'Show Top 4–13' : 'View All Rankings'}
          </button>
        </div>
      </div>

      {/* Loading skeleton */}
      {loading ? (
        <div className="p-5 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-14 rounded-xl bg-[var(--bg-secondary)] animate-pulse"
            />
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-medium text-[var(--ink)]">
            No matching students found
          </p>
          <p className="text-xs text-[var(--mute)] mt-1">
            {search
              ? 'Try adjusting your search query.'
              : 'No ranked students available for this period yet.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--bg)] text-[11px] font-semibold uppercase tracking-wider text-[var(--mute)]">
                  <th className="py-3.5 pl-6 pr-3 w-20">Rank</th>
                  <th className="py-3.5 px-3">Student</th>
                  <th className="py-3.5 px-3">College</th>
                  <th className="py-3.5 px-3 text-right">Total XP</th>
                  <th className="py-3.5 px-3 text-right">Solved Questions</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Current Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)] text-sm">
                {items.map((student) => {
                  const isMe = currentUserId && student.id === currentUserId;
                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors ${
                        isMe
                          ? 'bg-[var(--brand-light)]'
                          : 'hover:bg-[var(--bg)]'
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-3 font-bold text-[var(--ink)]">
                        #{student.rank}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <LeaderboardAvatar
                            name={student.name}
                            url={student.avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[var(--ink)] truncate flex items-center gap-2">
                              <span>{student.name}</span>
                              {isMe && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--brand)] text-white">
                                  You
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[var(--mute)] max-w-[220px] truncate">
                        {student.college || 'College not specified'}
                      </td>
                      <td className="py-3.5 px-3 text-right font-bold text-[var(--brand)]">
                        {student.totalXp.toLocaleString()} XP
                      </td>
                      <td className="py-3.5 px-3 text-right font-medium text-[var(--ink)]">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)]" />
                          {student.solvedCount}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right font-medium text-[var(--ink)]">
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-amber-500" />
                          {student.streak} {student.streak === 1 ? 'Day' : 'Days'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-[var(--line)]">
            {items.map((student) => {
              const isMe = currentUserId && student.id === currentUserId;
              return (
                <div
                  key={student.id}
                  className={`p-4 flex items-center justify-between gap-3 ${
                    isMe ? 'bg-[var(--brand-light)]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-bold text-[var(--mute)] w-8 shrink-0">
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
                      <div className="text-xs text-[var(--mute)] truncate">
                        {student.college || 'College not specified'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-[var(--brand)]">
                      {student.totalXp.toLocaleString()} XP
                    </div>
                    <div className="text-[11px] text-[var(--mute)]">
                      {student.solvedCount} solved · {student.streak}d
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {(showAll || search) && totalPages > 1 && (
        <div className="px-5 py-4 border-t border-[var(--line)] flex items-center justify-between gap-3 text-xs text-[var(--mute)]">
          <span>
            Page {page} of {totalPages} ({total} students)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] disabled:opacity-40 hover:bg-[var(--bg-secondary)] transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] disabled:opacity-40 hover:bg-[var(--bg-secondary)] transition-colors"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
