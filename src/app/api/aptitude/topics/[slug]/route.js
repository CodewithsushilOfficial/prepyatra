import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request, { params }) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { slug } = await params;

  const topic = await prisma.aptitudeTopic.findFirst({
    where: { slug, status: 'PUBLISHED' },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      iconName: true,
      category: { select: { name: true, slug: true } },
      tests: {
        where: { status: 'PUBLISHED' },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        select: {
          id: true,
          title: true,
          slug: true,
          description: true,
          durationMinutes: true,
          totalQuestions: true,
          totalMarks: true,
          maxAttempts: true,
        },
      },
    },
  });

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  const testIds = topic.tests.map((t) => t.id);
  const [results, activeAttempts] = await Promise.all([
    prisma.aptitudeResult.findMany({
      where: { userId: auth.user.id, testId: { in: testIds } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, attemptId: true, testId: true, score: true, maxMarks: true, accuracy: true, createdAt: true },
    }),
    prisma.aptitudeAttempt.findMany({
      where: { userId: auth.user.id, testId: { in: testIds }, status: 'IN_PROGRESS' },
      select: { id: true, testId: true, expiresAt: true },
    }),
  ]);

  const resultsByTest = new Map();
  for (const r of results) {
    if (!resultsByTest.has(r.testId)) resultsByTest.set(r.testId, []);
    resultsByTest.get(r.testId).push(r);
  }
  const activeByTest = new Map(activeAttempts.map((a) => [a.testId, a]));

  const tests = topic.tests.map((t) => {
    const list = resultsByTest.get(t.id) || [];
    const bestScore = list.length > 0 ? Math.max(...list.map((r) => r.score)) : null;
    const latestResult = list[0] || null;
    const activeAttempt = activeByTest.get(t.id) || null;
    return {
      ...t,
      attemptCount: list.length,
      bestScore,
      latestResult,
      activeAttemptId: activeAttempt && new Date(activeAttempt.expiresAt) > new Date() ? activeAttempt.id : null,
    };
  });

  return NextResponse.json({ topic: { ...topic, tests } });
}
