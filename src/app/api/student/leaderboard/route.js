import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

const DIFFICULTY_XP = {
  EASY: 5,
  MEDIUM: 10,
  HARD: 15,
};

function getPeriodStart(period) {
  const now = new Date();
  if (period === 'today') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (period === 'week') {
    const d = new Date(now);
    d.setDate(d.getDate() - 7);
    return d;
  }
  if (period === 'month') {
    const d = new Date(now);
    d.setMonth(d.getMonth() - 1);
    return d;
  }
  return null;
}

const getCachedRankedStudents = unstable_cache(
  async (period) => {
    const periodStart = getPeriodStart(period);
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
          where: {
            status: 'SOLVED',
            ...(periodStart ? { solvedAt: { gte: periodStart } } : {}),
          },
          select: {
            question: { select: { difficulty: true } },
          },
        },
        dailyActivities: {
          where: periodStart ? { activityDate: { gte: periodStart.toISOString().slice(0, 10) } } : undefined,
          select: { id: true },
        },
      },
    });

    return students
      .map((s) => {
        const solvedCount = s.questionProgress.length;
        const questionXp = s.questionProgress.reduce((sum, qp) => {
          const diff = qp.question?.difficulty || 'MEDIUM';
          return sum + (DIFFICULTY_XP[diff] || 10);
        }, 0);

        const activeDays = s.dailyActivities.length;
        const activityXp = activeDays * 2;
        const streak = activeDays;
        const streakBonus = streak >= 30 ? 100 : streak >= 7 ? 20 : 0;
        const totalXp = questionXp + activityXp + streakBonus;

        return {
          id: s.id,
          name: s.name || 'Student',
          avatarUrl: s.avatarUrl || null,
          college: s.studentProfile?.college || null,
          totalXp,
          solvedCount,
          activeDays,
          streak,
          createdAt: s.createdAt,
        };
      })
      .filter((s) => s.totalXp > 0)
      .sort((a, b) => {
        if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
        if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
        if (b.activeDays !== a.activeDays) return b.activeDays - a.activeDays;
        return new Date(a.createdAt) - new Date(b.createdAt);
      })
      .map((entry, idx) => ({
        ...entry,
        rank: idx + 1,
      }));
  },
  ['student-leaderboard'],
  { revalidate: 60, tags: ['leaderboard'] }
);

export async function GET(request) {
  try {
    const auth = await requireAuth(request).catch(() => ({ error: true }));
    const currentUserId = !auth?.error ? auth.user?.id : null;

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';
    const ranked = await getCachedRankedStudents(period);

    const top3 = ranked.slice(0, 3);
    const top10 = ranked.slice(3, 13);

    const myIndex = currentUserId ? ranked.findIndex((r) => r.id === currentUserId) : -1;
    const myEntry = myIndex !== -1 ? ranked[myIndex] : null;
    const nextAbove = myIndex > 0 ? ranked[myIndex - 1] : null;
    const xpToNextRank =
      myEntry && nextAbove ? Math.max(1, nextAbove.totalXp - myEntry.totalXp + 1) : 0;

    return NextResponse.json({
      period,
      totalParticipants: ranked.length,
      top3,
      top10,
      myRank: myEntry
        ? {
            ...myEntry,
            xpToNextRank,
          }
        : null,
    }, {
      headers: { 'Cache-Control': 'private, max-age=15, stale-while-revalidate=30' },
    });
  } catch (err) {
    const isConnError = err?.code === 'P1001' || err?.code === 'P1002';
    return NextResponse.json(
      {
        error: isConnError ? 'Database temporarily unavailable' : 'Failed to load leaderboard',
        code: err?.code || 'UNKNOWN',
      },
      { status: isConnError ? 503 : 500 }
    );
  }
}
