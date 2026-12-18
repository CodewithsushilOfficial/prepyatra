import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get('category') || 'all';
  const search = (searchParams.get('search') || '').trim().toLowerCase();

  const categories = await prisma.aptitudeCategory.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, slug: true, description: true },
  });

  const topics = await prisma.aptitudeTopic.findMany({
    where: {
      status: 'PUBLISHED',
      ...(categorySlug !== 'all' ? { category: { slug: categorySlug } } : {}),
    },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      iconName: true,
      category: { select: { id: true, name: true, slug: true } },
      tests: {
        where: { status: 'PUBLISHED' },
        select: { id: true, totalQuestions: true },
      },
      _count: { select: { questions: true } },
    },
  });

  // Get student's completed test IDs
  const completedResults = await prisma.aptitudeResult.findMany({
    where: { userId: auth.user.id },
    select: { testId: true },
    distinct: ['testId'],
  });
  const completedTestIds = new Set(completedResults.map((r) => r.testId));

  const filtered = topics
    .filter((t) => !search || t.name.toLowerCase().includes(search) || (t.description || '').toLowerCase().includes(search))
    .map((t) => {
      const testCount = t.tests.length;
      const completedTests = t.tests.filter((test) => completedTestIds.has(test.id)).length;
      const totalQuestions = t._count.questions || t.tests.reduce((s, test) => s + (test.totalQuestions || 0), 0);
      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        description: t.description,
        iconName: t.iconName,
        category: t.category,
        testCount,
        totalQuestions,
        completedTests,
        completionPct: testCount > 0 ? Math.round((completedTests / testCount) * 100) : 0,
      };
    });

  return NextResponse.json({
    categories,
    topics: filtered,
    summary: {
      totalTopics: filtered.length,
      totalTests: filtered.reduce((s, t) => s + t.testCount, 0),
      totalQuestions: filtered.reduce((s, t) => s + t.totalQuestions, 0),
      completedTests: completedTestIds.size,
    },
  }, {
    headers: { 'Cache-Control': 'private, max-age=30, stale-while-revalidate=60' },
  });
}
