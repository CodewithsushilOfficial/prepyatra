import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const patterns = await prisma.pattern.findMany({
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
              youtubeUrl: true,
              displayOrder: true,
            },
          },
        },
        orderBy: { question: { displayOrder: 'asc' } },
      },
    },
  });

  const allQuestionIds = [];
  for (const p of patterns) {
    for (const m of p.questions) {
      allQuestionIds.push(m.question.id);
    }
  }
  const uniqueIds = [...new Set(allQuestionIds)];

  const [progressRows, bookmarkRows] = await Promise.all([
    uniqueIds.length > 0
      ? prisma.studentQuestionProgress.findMany({
          where: { userId: user.id, questionId: { in: uniqueIds } },
          select: { questionId: true, status: true },
        })
      : [],
    uniqueIds.length > 0
      ? prisma.bookmark.findMany({
          where: { userId: user.id, questionId: { in: uniqueIds } },
          select: { questionId: true },
        })
      : [],
  ]);

  const progressMap = new Map(progressRows.map((r) => [r.questionId, r.status]));
  const bookmarkSet = new Set(bookmarkRows.map((b) => b.questionId));

  const formattedPatterns = patterns.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    questions: p.questions.map((m) => ({
      id: m.question.id,
      title: m.question.title,
      slug: m.question.slug,
      difficulty: m.question.difficulty,
      leetcodeUrl: m.question.leetcodeUrl,
      gfgUrl: m.question.gfgUrl,
      youtubeUrl: m.question.youtubeUrl,
      status: progressMap.get(m.question.id) || 'NOT_STARTED',
      bookmarked: bookmarkSet.has(m.question.id),
    })),
  }));

  return NextResponse.json({
    patterns: formattedPatterns,
    totalUniqueQuestions: uniqueIds.length,
    solvedUniqueQuestions: uniqueIds.filter((id) => progressMap.get(id) === 'SOLVED').length,
  });
}
