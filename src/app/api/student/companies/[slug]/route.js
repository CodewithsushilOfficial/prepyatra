import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { slug } = await params;

  const company = await prisma.company.findFirst({
    where: { slug, status: 'PUBLISHED' },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      description: true,
      category: true,
      website: true,
    },
  });

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  const mappings = await prisma.questionCompanyMap.findMany({
    where: {
      companyId: company.id,
      question: { status: 'PUBLISHED' },
    },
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
          sourceAttribution: true,
          displayOrder: true,
          topic: {
            select: { id: true, title: true, slug: true, displayOrder: true },
          },
        },
      },
    },
    orderBy: {
      question: { displayOrder: 'asc' },
    },
  });

  const questionIds = mappings.map((m) => m.question.id);

  const [progressRows, bookmarkRows] = await Promise.all([
    questionIds.length > 0
      ? prisma.studentQuestionProgress.findMany({
          where: { userId: user.id, questionId: { in: questionIds } },
          select: { questionId: true, status: true },
        })
      : [],
    questionIds.length > 0
      ? prisma.bookmark.findMany({
          where: { userId: user.id, questionId: { in: questionIds } },
          select: { questionId: true },
        })
      : [],
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.questionId, p.status]));
  const bookmarkSet = new Set(bookmarkRows.map((b) => b.questionId));

  const questions = mappings.map((m) => {
    const q = m.question;
    const [attrPop, attrTags] = (q.sourceAttribution || '').split('|');
    const popularity =
      attrPop ||
      ((q.displayOrder ?? 99) <= 15
        ? 'Very Hot'
        : (q.displayOrder ?? 99) <= 35
        ? 'Hot'
        : 'Warm');
    const tags = attrTags
      ? attrTags.split(';').filter(Boolean)
      : [q.topic?.title || 'Arrays'];
    return {
      id: q.id,
      title: q.title,
      slug: q.slug,
      difficulty: q.difficulty,
      leetcodeUrl: q.leetcodeUrl,
      gfgUrl: q.gfgUrl,
      youtubeUrl: q.youtubeUrl,
      topicId: q.topic?.id || 'general',
      topicTitle: q.topic?.title || 'Arrays',
      tags,
      popularity,
      topicOrder: q.topic?.displayOrder ?? 999,
      status: progressMap.get(q.id) || 'NOT_STARTED',
      bookmarked: bookmarkSet.has(q.id),
    };
  });

  const solvedCount = questions.filter((q) => q.status === 'SOLVED').length;
  const bookmarkedCount = questions.filter((q) => q.bookmarked).length;
  const totalQuestions = questions.length;
  const completionPercentage =
    totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;

  return NextResponse.json({
    company,
    stats: {
      totalQuestions,
      solvedCount,
      remainingCount: Math.max(0, totalQuestions - solvedCount),
      bookmarkedCount,
      completionPercentage,
    },
    questions,
  });
}
