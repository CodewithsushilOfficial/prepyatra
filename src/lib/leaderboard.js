import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';

export const DIFFICULTY_XP = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 15,
};

const APP_TIMEZONE = 'Asia/Kolkata';

export function normalizePeriod(rawPeriod) {
  const value = String(rawPeriod || 'all').toLowerCase().trim();
  if (value === 'week' || value === 'weekly') return 'week';
  if (value === 'month' || value === 'monthly') return 'month';
  if (value === 'all' || value === 'all-time' || value === 'all_time') return 'all';
  return null;
}

function getZonedDateParts(date = new Date(), timeZone = APP_TIMEZONE) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  });
  const parts = formatter.formatToParts(date);
  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: map.weekday,
    dateStr: `${map.year}-${map.month}-${map.day}`,
  };
}

export function getPeriodBounds(period) {
  if (period === 'all') {
    return { start: null, end: null };
  }

  const now = new Date();
  const { year, month, day, weekday } = getZonedDateParts(now, APP_TIMEZONE);
  // Asia/Kolkata is UTC+05:30
  const offsetMs = 5.5 * 60 * 60 * 1000;

  if (period === 'month') {
    const startUtcMs = Date.UTC(year, month - 1, 1, 0, 0, 0) - offsetMs;
    const endUtcMs = Date.UTC(year, month, 1, 0, 0, 0) - offsetMs;
    return { start: new Date(startUtcMs), end: new Date(endUtcMs) };
  }

  // week: Monday to next Monday
  const weekdayMap = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  const daysSinceMonday = weekdayMap[weekday] ?? 0;
  const startUtcMs = Date.UTC(year, month - 1, day - daysSinceMonday, 0, 0, 0) - offsetMs;
  const endUtcMs = startUtcMs + 7 * 24 * 60 * 60 * 1000;
  return { start: new Date(startUtcMs), end: new Date(endUtcMs) };
}

function computeCurrentStreak(activityDates, todayStr) {
  if (!activityDates || activityDates.length === 0) return 0;
  const dateSet = new Set(activityDates);

  const [y, m, d] = todayStr.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));

  const formatUtc = (dt) => dt.toISOString().slice(0, 10);

  // If not active today, check if active yesterday (streak still alive)
  if (!dateSet.has(formatUtc(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!dateSet.has(formatUtc(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (dateSet.has(formatUtc(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

const fetchRankedLeaderboardCached = unstable_cache(
  async (period) => {
    const { start, end } = getPeriodBounds(period);
    const { dateStr: todayStr } = getZonedDateParts(new Date(), APP_TIMEZONE);

    const solvedWhere = {
      status: 'SOLVED',
      ...(start && end ? { solvedAt: { gte: start, lt: end } } : {}),
    };

    const students = await prisma.user.findMany({
      where: { role: 'STUDENT', status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        studentProfile: {
          select: {
            college: true,
          },
        },
        questionProgress: {
          where: solvedWhere,
          select: {
            attempts: true,
            question: { select: { difficulty: true } },
          },
        },
        dailyActivities: {
          where: {
            OR: [{ solvedCount: { gt: 0 } }, { attemptedCount: { gt: 0 } }],
          },
          select: {
            activityDate: true,
          },
        },
      },
    });

    const computed = students.map((s) => {
      const solvedCount = s.questionProgress.length;
      let totalXp = 0;
      let totalAttempts = 0;

      for (const qp of s.questionProgress) {
        const diff = qp.question?.difficulty || 'MEDIUM';
        totalXp += DIFFICULTY_XP[diff] ?? 10;
        totalAttempts += qp.attempts > 0 ? qp.attempts : 1;
      }

      const accuracy =
        solvedCount > 0 && totalAttempts > 0
          ? Math.min(100, Math.round((solvedCount / totalAttempts) * 100))
          : 0;

      const activityDates = s.dailyActivities.map((da) => da.activityDate);
      const streak = computeCurrentStreak(activityDates, todayStr);

      return {
        id: s.id,
        name: s.name?.trim() || 'Student',
        avatarUrl: s.avatarUrl || null,
        college: s.studentProfile?.college?.trim() || null,
        totalXp,
        solvedCount,
        streak,
        accuracy,
        createdAt: s.createdAt,
      };
    });

    computed.sort((a, b) => {
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
      if (b.streak !== a.streak) return b.streak - a.streak;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      const timeDiff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (timeDiff !== 0) return timeDiff;
      return a.id.localeCompare(b.id);
    });

    const ranked = computed.map((entry, idx) => ({
      id: entry.id,
      rank: idx + 1,
      name: entry.name,
      avatarUrl: entry.avatarUrl,
      college: entry.college,
      totalXp: entry.totalXp,
      solvedCount: entry.solvedCount,
      streak: entry.streak,
      accuracy: entry.accuracy,
    }));

    const totalParticipants = ranked.length;
    const totalSolved = ranked.reduce((sum, s) => sum + s.solvedCount, 0);
    const topScore = ranked.length > 0 ? ranked[0].totalXp : 0;
    const highestStreak = ranked.reduce((max, s) => (s.streak > max ? s.streak : max), 0);

    return {
      ranked,
      stats: {
        totalParticipants,
        totalSolved,
        topScore,
        highestStreak,
      },
    };
  },
  ['student-leaderboard-v2'],
  { revalidate: 60, tags: ['leaderboard'] }
);

export async function getRankedLeaderboard(period = 'all') {
  const normalized = normalizePeriod(period) || 'all';
  return fetchRankedLeaderboardCached(normalized);
}

export function getStudentRankDetails(ranked, userId) {
  if (!userId || !Array.isArray(ranked) || ranked.length === 0) {
    return null;
  }

  const myIndex = ranked.findIndex((r) => r.id === userId);
  if (myIndex === -1) return null;

  const myEntry = ranked[myIndex];
  const nextAbove = myIndex > 0 ? ranked[myIndex - 1] : null;
  const xpToNextRank = nextAbove ? Math.max(1, nextAbove.totalXp - myEntry.totalXp + 1) : 0;

  let progressToNextRank = 100;
  if (nextAbove) {
    const targetXp = nextAbove.totalXp + 1;
    progressToNextRank =
      targetXp > 0 ? Math.min(99, Math.max(0, Math.round((myEntry.totalXp / targetXp) * 100))) : 0;
  }

  return {
    myRank: myEntry,
    nextRank: nextAbove ? { rank: nextAbove.rank, totalXp: nextAbove.totalXp, name: nextAbove.name } : null,
    xpToNextRank,
    progressToNextRank,
  };
}
