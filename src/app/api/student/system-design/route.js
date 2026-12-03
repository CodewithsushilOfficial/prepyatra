import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const sheet = await prisma.sheet.findUnique({
    where: { slug: 'system-design-sheet-32' },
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
      articleUrl: true,
      youtubeUrl: true,
      sourceAttribution: true,
      displayOrder: true,
    },
  });

  const ids = questions.map((q) => q.id);
  const progressRows =
    ids.length > 0
      ? await prisma.studentQuestionProgress.findMany({
          where: { userId: user.id, questionId: { in: ids } },
          select: { questionId: true, status: true },
        })
      : [];

  const progressMap = new Map(progressRows.map((r) => [r.questionId, r.status]));

  return NextResponse.json({
    sheet,
    questions: questions.map((q) => {
      const [level, compStr] = (q.sourceAttribution || 'HLD|').split('|');
      const companies = compStr ? compStr.split(';').filter(Boolean) : [];
      return {
        id: q.id,
        title: q.title,
        slug: q.slug,
        level: level === 'LLD' ? 'LLD' : 'HLD',
        companies,
        articleUrl: q.articleUrl,
        youtubeUrl: q.youtubeUrl,
        displayOrder: q.displayOrder,
        status: progressMap.get(q.id) || 'NOT_STARTED',
      };
    }),
  });
}
