import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';
import { getTodayDateKey } from '@/lib/utils';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const tz = user.timezone || 'Asia/Kolkata';
  const todayKey = getTodayDateKey(tz);

  const [
    totalQuestions,
    solvedCount,
    attemptedCount,
    revisionCount,
    bookmarkedCount,
    dailyActivities,
    recentProgress,
    recentBookmarks,
    lastPosition,
    categories,
    solvedBySheet,
    recommendedSheets,
  ] = await Promise.all([
    prisma.question.count({ where: { status: 'PUBLISHED' } }),
    prisma.studentQuestionProgress.count({ where: { userId: user.id, status: 'SOLVED' } }),
    prisma.studentQuestionProgress.count({ where: { userId: user.id, status: 'ATTEMPTED' } }),
    prisma.studentQuestionProgress.count({ where: { userId: user.id, status: 'REVISION' } }),
    prisma.bookmark.count({ where: { userId: user.id } }),
    prisma.dailyActivity.findMany({
      where: { userId: user.id },
      orderBy: { activityDate: 'asc' },
      take: 180,
    }),
    prisma.studentQuestionProgress.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
      take: 8,
      include: {
        question: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            sheet: { select: { title: true, slug: true } },
          },
        },
      },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        question: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            sheet: { select: { title: true, slug: true } },
          },
        },
      },
    }),
    prisma.lastLearningPosition.findUnique({
      where: { userId: user.id },
    }),
    prisma.contentCategory.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        sheets: {
          where: { status: 'PUBLISHED' },
          select: {
            id: true,
            _count: {
              select: {
                questions: { where: { status: 'PUBLISHED' } },
              },
            },
          },
        },
      },
    }),
    prisma.studentQuestionProgress.findMany({
      where: { userId: user.id, status: 'SOLVED' },
      select: {
        question: {
          select: { sheetId: true },
        },
      },
    }),
    prisma.sheet.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { updatedAt: 'desc' },
      take: 4,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        _count: {
          select: { questions: { where: { status: 'PUBLISHED' } } },
        },
      },
    }),
  ]);

  const remainingCount = Math.max(0, totalQuestions - solvedCount);
  const completionPercentage =
    totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

  const totalAttemptedOrSolved = solvedCount + attemptedCount;
  const accuracy =
    totalAttemptedOrSolved > 0 ? Math.round((solvedCount / totalAttemptedOrSolved) * 100) : 0;

  // Accurate streak calculation in student's timezone
  const activeDates = dailyActivities
    .filter((d) => d.solvedCount > 0)
    .map((d) => d.activityDate)
    .sort();
  const activeDays = activeDates.length;

  let longestStreak = 0;
  let running = 0;
  for (let i = 0; i < activeDates.length; i++) {
    if (i === 0) {
      running = 1;
    } else {
      const prev = new Date(activeDates[i - 1] + 'T00:00:00Z');
      const curr = new Date(activeDates[i] + 'T00:00:00Z');
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      running = diffDays === 1 ? running + 1 : 1;
    }
    if (running > longestStreak) longestStreak = running;
  }

  let currentStreak = 0;
  if (activeDates.length > 0) {
    const lastActive = activeDates[activeDates.length - 1];
    const todayDate = new Date(todayKey + 'T00:00:00Z');
    const lastDate = new Date(lastActive + 'T00:00:00Z');
    const diffFromToday = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));
    if (diffFromToday <= 1) {
      currentStreak = running;
    }
  }

  // Skill analysis by category
  const solvedSheetCounts = new Map();
  for (const item of solvedBySheet) {
    const sid = item.question?.sheetId;
    if (sid) solvedSheetCounts.set(sid, (solvedSheetCounts.get(sid) || 0) + 1);
  }

  const skillAnalysis = categories
    .map((cat) => {
      const available = cat.sheets.reduce((acc, s) => acc + (s._count?.questions || 0), 0);
      const completed = cat.sheets.reduce((acc, s) => acc + (solvedSheetCounts.get(s.id) || 0), 0);
      const remaining = Math.max(0, available - completed);
      const percentage = available > 0 ? Math.round((completed / available) * 100) : 0;
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        available,
        completed,
        remaining,
        percentage,
      };
    })
    .filter((c) => c.available > 0 || c.completed > 0);

  // Merge recent activity
  const recentActivity = [
    ...recentProgress.map((p) => ({
      id: `prog-${p.id}`,
      type: p.status === 'SOLVED' ? 'SOLVED' : p.status === 'REVISION' ? 'REVISION' : 'ATTEMPTED',
      title: p.question?.title || 'Question',
      subtitle: p.question?.sheet?.title || 'Practice',
      sheetSlug: p.question?.sheet?.slug || null,
      difficulty: p.question?.difficulty || null,
      timestamp: p.updatedAt,
    })),
    ...recentBookmarks.map((b) => ({
      id: `bm-${b.id}`,
      type: 'BOOKMARKED',
      title: b.question?.title || 'Question',
      subtitle: b.question?.sheet?.title || 'Bookmark',
      sheetSlug: b.question?.sheet?.slug || null,
      difficulty: b.question?.difficulty || null,
      timestamp: b.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);

  // Recommendations
  const recommendations = recommendedSheets.map((s) => {
    const total = s._count?.questions || 0;
    const completed = solvedSheetCounts.get(s.id) || 0;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      id: s.id,
      title: s.title,
      slug: s.slug,
      description: s.description,
      totalQuestions: total,
      completedQuestions: completed,
      percentage,
    };
  });

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      timezone: tz,
    },
    todayKey,
    stats: {
      totalQuestions,
      solvedCount,
      remainingCount,
      attemptedCount,
      revisionCount,
      bookmarkedCount,
      completionPercentage,
      accuracy,
      currentStreak,
      longestStreak,
      activeDays,
    },
    dailyActivities,
    skillAnalysis,
    recentActivity,
    recommendations,
    lastPosition,
  });
}
