import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(request, { params }) {
  const { slug } = await params;
  const user = await getSession();

  const sheet = await prisma.sheet.findUnique({
    where: { slug },
    include: {
      category: { select: { name: true, slug: true } },
      sections: {
        where: { status: 'PUBLISHED' },
        orderBy: { displayOrder: 'asc' },
        include: {
          topics: {
            where: { status: 'PUBLISHED' },
            orderBy: { displayOrder: 'asc' },
            include: {
              subtopics: {
                where: { status: 'PUBLISHED' },
                orderBy: { displayOrder: 'asc' },
                include: {
                  questions: {
                    where: { status: 'PUBLISHED' },
                    orderBy: { displayOrder: 'asc' },
                  },
                },
              },
              questions: {
                where: { status: 'PUBLISHED', subtopicId: null },
                orderBy: { displayOrder: 'asc' },
              },
            },
          },
        },
      },
      topics: {
        where: { status: 'PUBLISHED', sectionId: null },
        orderBy: { displayOrder: 'asc' },
        include: {
          subtopics: {
            where: { status: 'PUBLISHED' },
            orderBy: { displayOrder: 'asc' },
            include: {
              questions: {
                where: { status: 'PUBLISHED' },
                orderBy: { displayOrder: 'asc' },
              },
            },
          },
          questions: {
            where: { status: 'PUBLISHED', subtopicId: null },
            orderBy: { displayOrder: 'asc' },
          },
        },
      },
    },
  });

  if (!sheet || sheet.status !== 'PUBLISHED') {
    return NextResponse.json({ error: 'Sheet not found' }, { status: 404 });
  }

  let progressMap = {};
  let bookmarkSet = {};

  if (user) {
    const [progress, bookmarks] = await Promise.all([
      prisma.studentQuestionProgress.findMany({
        where: { userId: user.id, question: { sheetId: sheet.id } },
        select: { questionId: true, status: true },
      }),
      prisma.bookmark.findMany({
        where: { userId: user.id, question: { sheetId: sheet.id } },
        select: { questionId: true },
      }),
    ]);

    progressMap = Object.fromEntries(progress.map((p) => [p.questionId, p.status]));
    bookmarkSet = Object.fromEntries(bookmarks.map((b) => [b.questionId, true]));
  }

  return NextResponse.json({ sheet, progressMap, bookmarkSet });
}
