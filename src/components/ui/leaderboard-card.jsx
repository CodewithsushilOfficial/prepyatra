'use client';

import { useState } from 'react';
import { Crown, ChevronLeft, ChevronRight } from 'lucide-react';

export function LeaderboardCard({
  title = 'Leaderboard',
  subtitle = '',
  rankings = [],
  currentUserId = null,
  period = 'all',
  onPeriodChange,
  loading = false,
}) {
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  const top3 = rankings.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

  const totalPages = Math.max(1, Math.ceil(rankings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = rankings.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="rounded-[16px] border border-[#26282E] bg-[#101010] text-[#F5F5F5] p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          {subtitle && <p className="text-xs text-[#A1A1AA] mt-1">{subtitle}</p>}
        </div>

        {onPeriodChange && (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#26282E] bg-[#080808] w-fit">
            {[
              ['week', 'Weekly'],
              ['month', 'Monthly'],
              ['all', 'All Time'],
            ].map(([k, label]) => (
              <button
                key={k}
                onClick={() => { setPage(1); onPeriodChange(k); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  period === k ? 'bg-[#22242A] text-[#F5F5F5]' : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-64 rounded-xl bg-[#080808] border border-[#26282E] animate-pulse" />
      ) : rankings.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#A1A1AA]">
          No rankings available yet. Start solving questions to enter the leaderboard!
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          <div className="grid grid-cols-3 gap-3 sm:gap-5 items-end max-w-xl mx-auto pt-4">
            {podiumOrder.map((student) => {
              const isFirst = student.rank === 1;
              const isSecond = student.rank === 2;
              const barColor = isFirst
                ? 'bg-[#8B7523]/90 h-28'
                : isSecond
                ? 'bg-[#4B5563]/80 h-20'
                : 'bg-[#7C5832]/85 h-16';
              const crownColor = isFirst
                ? 'text-yellow-400'
                : isSecond
                ? 'text-zinc-300'
                : 'text-amber-500';

              return (
                <div key={student.id} className="flex flex-col items-center text-center">
                  <div className="relative mb-2">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-[#26282E] bg-[#16171B] flex items-center justify-center font-bold text-sm overflow-hidden">
                      {student.avatarUrl ? (
                        <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" />
                      ) : (
                        student.name?.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#101010] border border-[#26282E] flex items-center justify-center ${crownColor}`}>
                      <Crown className="w-3 h-3" />
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold truncate max-w-[100px] sm:max-w-[140px]">
                    {student.name}
                  </div>
                  <div className="text-[11px] text-[#A1A1AA] mb-1">
                    {student.totalXp.toLocaleString()} XP
                  </div>
                  <div className="text-[10px] text-[#71717A] mb-2">
                    {student.solvedCount || 0} solved · 🔥 {student.streak || 0}d
                  </div>
                  <div className={`w-full rounded-t-xl flex items-start justify-center pt-2 font-bold text-sm text-[#F5F5F5] ${barColor}`}>
                    {student.rank}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ranked List */}
          <div className="rounded-xl border border-[#26282E] bg-[#080808] divide-y divide-[#26282E] overflow-hidden">
            {pageItems.map((student) => {
              const isMe = currentUserId && student.id === currentUserId;
              const isTop3 = student.rank <= 3;
              return (
                <div
                  key={student.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 ${
                    isMe ? 'ring-1 ring-inset ring-[#F5F5F5]/70 bg-[#16171B]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 flex items-center gap-1 text-xs font-semibold text-[#A1A1AA] shrink-0">
                      <span>{student.rank}</span>
                      {isTop3 && (
                        <Crown
                          className={`w-3.5 h-3.5 ${
                            student.rank === 1 ? 'text-yellow-400' : student.rank === 2 ? 'text-zinc-300' : 'text-amber-500'
                          }`}
                        />
                      )}
                    </div>
                    <div className="w-9 h-9 rounded-full bg-[#16171B] border border-[#26282E] flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                      {student.avatarUrl ? (
                        <img src={student.avatarUrl} alt={student.name} className="w-full h-full object-cover" />
                      ) : (
                        student.name?.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {student.name} {isMe && <span className="text-[11px] text-emerald-400 ml-1">(You)</span>}
                      </div>
                      <div className="text-[11px] text-[#71717A] truncate">
                        {student.college || 'Student'} · {student.solvedCount || 0} solved · {student.accuracy || 0}% acc
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-[#F5F5F5] shrink-0">
                    {student.totalXp.toLocaleString()} XP
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <div className="flex items-center gap-2">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="px-2 py-1 rounded-lg border border-[#26282E] bg-[#080808] text-[#F5F5F5]"
              >
                {[10, 25, 50].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="p-1.5 rounded-lg border border-[#26282E] disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span>Page {safePage} of {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="p-1.5 rounded-lg border border-[#26282E] disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
