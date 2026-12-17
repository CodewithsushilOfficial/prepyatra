import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const [
    totalCategories,
    totalTopics,
    totalTests,
    publishedTests,
    draftTests,
    totalQuestions,
    totalAttempts,
    activeAttempts,
    avgResult,
    recentAttempts,
  ] = await Promise.all([
    prisma.aptitudeCategory.count(),
    prisma.aptitudeTopic.count(),
    prisma.aptitudeTest.count(),
    prisma.aptitudeTest.count({ where: { status: 'PUBLISHED' } }),
    prisma.aptitudeTest.count({ where: { status: 'DRAFT' } }),
    prisma.aptitudeQuestion.count(),
    prisma.aptitudeAttempt.count(),
    prisma.aptitudeAttempt.count({ where: { status: 'IN_PROGRESS' } }),
    prisma.aptitudeResult.aggregate({ _avg: { score: true, accuracy: true } }),
    prisma.aptitudeResult.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        attemptId: true,
        score: true,
        maxMarks: true,
        accuracy: true,
        createdAt: true,
        attempt: {
          select: {
            test: { select: { title: true, topic: { select: { name: true } } } },
          },
        },
      },
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalCategories,
      totalTopics,
      totalTests,
      publishedTests,
      draftTests,
      totalQuestions,
      totalAttempts,
      activeAttempts,
      avgScore: Math.round((avgResult._avg.score || 0) * 10) / 10,
      avgAccuracy: Math.round((avgResult._avg.accuracy || 0) * 10) / 10,
    },
    recentAttempts,
  });
}
