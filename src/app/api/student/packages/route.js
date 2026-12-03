import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const tiers = await prisma.packageTier.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    include: {
      questions: {
        where: { question: { status: 'PUBLISHED' } },
        include: {
          question: {
            select: {
              id: true,
              title: true,
              slug: true,
              difficulty: true,
              leetcodeUrl: true,
              gfgUrl: true,
              displayOrder: true,
              topic: { select: { title: true } },
            },
          },
        },
        orderBy: { question: { displayOrder: 'asc' } },
      },
    },
  });

  const allQuestions = [];
  const seenQ = new Set();
  for (const tier of tiers) {
    for (const m of tier.questions) {
      if (!seenQ.has(m.question.id)) {
        seenQ.add(m.question.id);
        allQuestions.push({
          ...m.question,
          packageId: tier.id,
          packageName: tier.name,
          packageSlug: tier.slug,
          packageOrder: tier.displayOrder,
        });
      }
    }
  }

  allQuestions.sort((a, b) => a.packageOrder - b.packageOrder || a.displayOrder - b.displayOrder);

  const ids = allQuestions.map((q) => q.id);
  const [progressRows, bookmarkRows] = await Promise.all([
    ids.length > 0
      ? prisma.studentQuestionProgress.findMany({
          where: { userId: user.id, questionId: { in: ids } },
          select: { questionId: true, status: true },
        })
      : [],
    ids.length > 0
      ? prisma.bookmark.findMany({
          where: { userId: user.id, questionId: { in: ids } },
          select: { questionId: true },
        })
      : [],
  ]);

  const progressMap = new Map(progressRows.map((r) => [r.questionId, r.status]));
  const bookmarkSet = new Set(bookmarkRows.map((b) => b.questionId));

  const questions = allQuestions.map((q) => ({
    id: q.id,
    title: q.title,
    slug: q.slug,
    topic: q.topic?.title || 'Arrays',
    difficulty: q.difficulty,
    leetcodeUrl: q.leetcodeUrl,
    gfgUrl: q.gfgUrl,
    packageName: q.packageName,
    packageSlug: q.packageSlug,
    status: progressMap.get(q.id) || 'NOT_STARTED',
    bookmarked: bookmarkSet.has(q.id),
  }));

  return NextResponse.json({
    tiers: tiers.map((t) => ({ id: t.id, name: t.name, slug: t.slug })),
    questions,
  });
}
