'use client';

import { useState, useEffect, useCallback } from 'react';
import { Trophy, RefreshCw, AlertCircle } from 'lucide-react';
import LeaderboardStatsCards from '@/components/student/leaderboard/LeaderboardStatsCards';
import ChampionsPodium from '@/components/student/leaderboard/ChampionsPodium';
import PersonalRankCard from '@/components/student/leaderboard/PersonalRankCard';
import RankingTable from '@/components/student/leaderboard/RankingTable';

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
  const currentUserId = data?.myRank?.id || null;

  const isViewingAllOrSearch = showAll || Boolean(debouncedSearch);
  const tableItems = isViewingAllOrSearch ? allData?.items || [] : top10;
  const tableLoading = isViewingAllOrSearch ? allLoading : loading;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* SECTION A — HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)] flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-[var(--brand-light)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </span>
            <span>Leaderboard</span>
          </h1>
          <p className="text-sm text-[var(--mute)] mt-1.5">
            Your hard work deserves recognition. Compete, learn and climb the ranks.
          </p>
        </div>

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
      )}

      {/* SECTION B — OVERVIEW STATISTICS */}
      <LeaderboardStatsCards stats={data?.stats} loading={loading} />

      {/* SECTION C — CHAMPIONS PODIUM */}
      {!error && (
        <ChampionsPodium
          top3={top3}
          currentUserId={currentUserId}
          loading={loading}
        />
      )}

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
        </div>
      )}
    </div>
  );
}
