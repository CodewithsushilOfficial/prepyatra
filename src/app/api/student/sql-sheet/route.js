import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const sheet = await prisma.sheet.findUnique({
    where: { slug: 'sql-sheet-110' },
    select: { id: true, title: true, description: true },
  });

  if (!sheet) {
    return NextResponse.json({ sheet: null, questions: [] });
  }

  const questions = await prisma.question.findMany({
    where: { sheetId: sheet.id, status: 'PUBLISHED' },
    orderBy: { displayOrder: 'asc' },
    select: {
      id: true,
      title: true,
      slug: true,
      difficulty: true,
      explanation: true,
      editorial: true,
      displayOrder: true,
    },
  });

  const ids = questions.map((q) => q.id);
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

  return NextResponse.json({
    sheet,
    questions: questions.map((q) => ({
      ...q,
      status: progressMap.get(q.id) || 'NOT_STARTED',
      bookmarked: bookmarkSet.has(q.id),
    })),
  });
}
