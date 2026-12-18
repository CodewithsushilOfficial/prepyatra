'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Trophy, Users, CheckCircle2, Flame, Star, Crown, ArrowUpRight, RefreshCw } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { Trophy, RefreshCw, AlertCircle } from 'lucide-react';
import LeaderboardStatsCards from '@/components/student/leaderboard/LeaderboardStatsCards';
import ChampionsPodium from '@/components/student/leaderboard/ChampionsPodium';
import PersonalRankCard from '@/components/student/leaderboard/PersonalRankCard';
import RankingTable from '@/components/student/leaderboard/RankingTable';

function Avatar({ name, url, size = 'md' }) {
  const cls = size === 'lg' ? 'w-16 h-16 text-lg' : 'w-9 h-9 text-xs';
  return (
    <div className={`${cls} rounded-full border border-[#26282E] bg-[#16171B] flex items-center justify-center font-bold text-[#F5F5F5] shrink-0 overflow-hidden`}>
      {url ? <img src={url} alt={name} className="w-full h-full object-cover" /> : (name || 'ST').slice(0, 2).toUpperCase()}
    </div>
  );
}
const PERIODS = [
  { key: 'week', label: 'Weekly' },
  { key: 'month', label: 'Monthly' },
  { key: 'all', label: 'All Time' },
];

export default function StudentLeaderboardPage() {
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLeaderboard = useCallback(() => {
  // Full rankings / search / pagination state
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [allData, setAllData] = useState(null);
  const [allLoading, setAllLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadMainLeaderboard = useCallback(async () => {
    setLoading(true);
    setError('');
    fetch(`/api/student/leaderboard?period=${period}`)
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load leaderboard');
        return r.json();
      })
      .then((d) => setData(d))
      .catch(() => setError('Unable to load leaderboard. Please try again.'))
      .finally(() => setLoading(false));
    try {
      const res = await fetch(`/api/student/leaderboard?period=${period}`);
      if (!res.ok) {
        throw new Error('Failed to load leaderboard');
      }
      const json = await res.json();
      setData(json);
    } catch {
      setError('Unable to load leaderboard. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [period]);

  const loadAllRankings = useCallback(async () => {
    if (!showAll && !debouncedSearch) {
      setAllData(null);
      return;
    }
    setAllLoading(true);
    try {
      const params = new URLSearchParams({
        period,
        page: String(page),
        limit: '20',
      });
      if (debouncedSearch) {
        params.set('search', debouncedSearch);
      }
      const res = await fetch(`/api/student/leaderboard/all?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to load full rankings');
      }
      const json = await res.json();
      setAllData(json);
    } catch {
      setError('Unable to load full rankings. Please try again.');
    } finally {
      setAllLoading(false);
    }
  }, [period, showAll, debouncedSearch, page]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);
    loadMainLeaderboard();
  }, [loadMainLeaderboard]);

  useEffect(() => {
    loadAllRankings();
  }, [loadAllRankings]);

  const handlePeriodChange = (nextPeriod) => {
    setPeriod(nextPeriod);
    setPage(1);
  };

  const handleToggleShowAll = () => {
    setShowAll((prev) => !prev);
    setPage(1);
  };

  const top3 = Array.isArray(data?.top3) ? data.top3 : [];
  const top10 = Array.isArray(data?.top10) ? data.top10 : [];
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);
  const currentUserId = data?.myRank?.id || null;

  const allShown = [...top3, ...top10];
  const topScore = allShown.length > 0 ? Math.max(...allShown.map((s) => s.totalXp || 0)) : 0;
  const topStreak = allShown.length > 0 ? Math.max(...allShown.map((s) => s.streak || 0)) : 0;
  const totalSolvedShown = allShown.reduce((sum, s) => sum + (s.solvedCount || 0), 0);
  const isViewingAllOrSearch = showAll || Boolean(debouncedSearch);
  const tableItems = isViewingAllOrSearch ? allData?.items || [] : top10;
  const tableLoading = isViewingAllOrSearch ? allLoading : loading;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 space-y-6 text-[#F5F5F5]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* SECTION A — HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-yellow-400" /> Leaderboard
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)] flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </span>
            <span>Leaderboard</span>
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">Compete. Improve. Get Recognized.</p>
          <p className="text-sm text-[var(--mute)] mt-1.5">
            Your hard work deserves recognition. Compete, learn and climb the ranks.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[#26282E] bg-[#101010] w-fit">
          {[
            ['week', 'Weekly'],
            ['month', 'Monthly'],
            ['all', 'All Time'],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setPeriod(k)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
                period === k ? 'bg-[#0D7F51] text-white' : 'text-[#A1A1AA] hover:text-[#F5F5F5]'
              }`}
            >
              {label}
            </button>
          ))}
        {/* Period Selector */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[var(--line)] bg-[var(--panel)] w-fit shadow-xs">
          {PERIODS.map((p) => {
            const active = period === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => handlePeriodChange(p.key)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[var(--brand)] text-white shadow-xs'
                    : 'text-[var(--mute)] hover:text-[var(--ink)] hover:bg-[var(--bg)]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: data?.totalParticipants ?? 0, icon: Users, color: 'text-emerald-400 bg-emerald-500/10' },
          { label: 'Questions Solved', value: totalSolvedShown.toLocaleString(), icon: CheckCircle2, color: 'text-[#16A36A] bg-[#16A36A]/10' },
          { label: 'Top Streak', value: `${topStreak} days`, icon: Flame, color: 'text-orange-400 bg-orange-500/10' },
          { label: 'Top Score', value: `${topScore.toLocaleString()} XP`, icon: Star, color: 'text-yellow-400 bg-yellow-500/10' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-[15px] border border-[#26282E] bg-[#101010] p-4 flex items-center gap-3.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-bold">{loading ? '—' : stat.value}</div>
                <div className="text-xs text-[#A1A1AA]">{stat.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {error ? (
        <div className="rounded-[15px] border border-red-500/30 bg-red-500/10 p-8 text-center space-y-3">
          <p className="text-sm text-red-300">{error}</p>
          <button onClick={loadLeaderboard} className="px-4 py-2 rounded-lg bg-[#0D7F51] text-white text-xs font-medium inline-flex items-center gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/20 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-red-700 dark:text-red-300">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              loadMainLeaderboard();
              if (isViewingAllOrSearch) loadAllRankings();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--panel)] border border-[var(--line)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-52 rounded-[15px] border border-[#26282E] bg-[#101010] animate-pulse" />
          ))}
        </div>
      ) : allShown.length === 0 ? (
        <div className="rounded-[15px] border border-[#26282E] bg-[#101010] p-12 text-center text-sm text-[#A1A1AA]">
          No eligible students found for this period.
        </div>
      ) : (
        <>
          {/* Top 3 Winners Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {podiumOrder.map((student) => {
              const isFirst = student.rank === 1;
              const isSecond = student.rank === 2;
              const borderCls = isFirst
                ? 'border-yellow-500/50 md:min-h-[260px]'
                : isSecond
                ? 'border-slate-400/40 md:min-h-[230px]'
                : 'border-amber-700/50 md:min-h-[220px]';
              const badgeCls = isFirst
                ? 'bg-yellow-500 text-black'
                : isSecond
                ? 'bg-slate-400 text-black'
                : 'bg-amber-700 text-white';
      )}

              return (
                <div
                  key={student.id}
                  className={`rounded-[15px] border bg-[#101010] p-5 flex flex-col items-center justify-between text-center gap-4 transition-transform hover:-translate-y-0.5 ${borderCls}`}
                >
                  <span className={`px-3 py-0.5 rounded-full text-xs font-bold inline-flex items-center gap-1 ${badgeCls}`}>
                    {isFirst && <Crown className="w-3.5 h-3.5" />} #{student.rank} {isFirst ? 'Champion' : isSecond ? 'Runner-up' : 'Third Place'}
                  </span>
      {/* SECTION B — OVERVIEW STATISTICS */}
      <LeaderboardStatsCards stats={data?.stats} loading={loading} />

                  <div className="flex flex-col items-center gap-2">
                    <Avatar name={student.name} url={student.avatarUrl} size="lg" />
                    <div>
                      <div className="font-bold text-base">{student.name}</div>
                      <div className="text-xs text-[#A1A1AA]">{student.college || 'Student'}</div>
                    </div>
                  </div>
      {/* SECTION C — CHAMPIONS PODIUM */}
      {!error && (
        <ChampionsPodium
          top3={top3}
          currentUserId={currentUserId}
          loading={loading}
        />
      )}

                  <div className="grid grid-cols-3 gap-2 w-full pt-3 border-t border-[#26282E] text-xs">
                    <div>
                      <div className="font-bold text-[#F5F5F5]">{student.totalXp}</div>
                      <div className="text-[11px] text-[#71717A]">XP</div>
                    </div>
                    <div>
                      <div className="font-bold text-emerald-400">{student.solvedCount || 0}</div>
                      <div className="text-[11px] text-[#71717A]">Solved</div>
                    </div>
                    <div>
                      <div className="font-bold text-orange-400">🔥 {student.streak || 0}</div>
                      <div className="text-[11px] text-[#71717A]">Days</div>
                    </div>
                  </div>
                </div>
              );
            })}
      {/* SECTION D & E — RANKING TABLE + PERSONAL RANK CARD */}
      {!error && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 order-2 lg:order-1">
            <RankingTable
              items={tableItems}
              currentUserId={currentUserId}
              loading={tableLoading}
              showAll={showAll}
              onToggleShowAll={handleToggleShowAll}
              search={search}
              onSearchChange={setSearch}
              page={allData?.page || 1}
              totalPages={allData?.totalPages || 1}
              total={allData?.total || 0}
              onPageChange={setPage}
            />
          </div>

          {/* Bottom 2-Column: Top Rankings Table + Your Rank Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 rounded-[15px] border border-[#26282E] bg-[#101010] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#26282E] font-semibold text-sm">Top Rankings</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#080808] text-xs text-[#A1A1AA]">
                    <tr>
                      <th className="text-left p-3.5">#</th>
                      <th className="text-left p-3.5">Student</th>
                      <th className="text-left p-3.5 hidden sm:table-cell">College</th>
                      <th className="text-right p-3.5">Total XP</th>
                      <th className="text-right p-3.5">Solved</th>
                      <th className="text-right p-3.5">Streak</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#26282E]">
                    {top10.map((s) => {
                      const isMe = data?.myRank?.id === s.id;
                      return (
                        <tr key={s.id} className={isMe ? 'bg-[#0D7F51]/15' : 'hover:bg-[#151515]'}>
                          <td className="p-3.5 font-semibold text-[#A1A1AA]">{s.rank}</td>
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <Avatar name={s.name} url={s.avatarUrl} />
                              <span className="font-medium truncate max-w-[140px] sm:max-w-none">{s.name}</span>
                            </div>
                          </td>
                          <td className="p-3.5 text-xs text-[#A1A1AA] hidden sm:table-cell">{s.college || '—'}</td>
                          <td className="p-3.5 text-right font-semibold">{s.totalXp}</td>
                          <td className="p-3.5 text-right text-emerald-400">{s.solvedCount || 0}</td>
                          <td className="p-3.5 text-right text-orange-400">🔥 {s.streak || 0}d</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Your Rank Card */}
            <div className="lg:col-span-4 rounded-[15px] border border-[#0D7F51]/40 bg-[#101010] p-5 space-y-4">
              <div className="text-sm font-semibold flex items-center gap-2">
                <Crown className="w-4 h-4 text-yellow-400" /> Your Rank
              </div>

              {data?.myRank ? (
                <>
                  <div className="py-4 rounded-xl border border-[#26282E] bg-[#080808] text-center space-y-1">
                    <div className="text-3xl font-bold text-[#16A36A]">#{data.myRank.rank}</div>
                    <div className="text-sm font-semibold">{data.myRank.totalXp} XP</div>
                    <div className="text-xs text-[#A1A1AA]">
                      {data.myRank.solvedCount || 0} Solved · 🔥 {data.myRank.streak || 0} Day Streak
                    </div>
                  </div>
                  {data.myRank.xpToNextRank > 0 && (
                    <div className="text-xs text-[#A1A1AA] text-center">
                      <strong className="text-[#F5F5F5]">{data.myRank.xpToNextRank} XP</strong> needed for next rank
                    </div>
                  )}
                </>
              ) : (
                <div className="py-6 text-center text-xs text-[#A1A1AA]">
                  Sign in as a student to see your personal rank.
                </div>
              )}

              <Link
                href="/dashboard/dsa-sheets"
                className="w-full py-2.5 rounded-lg bg-[#0D7F51] hover:bg-[#16A36A] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
              >
                Keep Climbing <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          <div className="lg:col-span-4 order-1 lg:order-2 lg:sticky lg:top-6">
            <PersonalRankCard
              myRank={data?.myRank}
              nextRank={data?.nextRank}
              xpToNextRank={data?.xpToNextRank}
              progressToNextRank={data?.progressToNextRank}
              totalParticipants={data?.totalParticipants}
              loading={loading}
            />
          </div>
        </>
        </div>
      )}
    </div>
  );
}
