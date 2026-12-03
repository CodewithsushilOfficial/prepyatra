import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';
import { getTodayDateKey } from '@/lib/utils';

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const { questionId, status } = await request.json();
    if (!questionId || !['NOT_STARTED', 'ATTEMPTED', 'SOLVED', 'REVISION'].includes(status)) {
      return NextResponse.json({ error: 'Invalid questionId or status' }, { status: 400 });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      select: { id: true, sheetId: true, sheet: { select: { slug: true } }, topic: { select: { slug: true } } },
    });

    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    const dateKey = getTodayDateKey(user.timezone || 'Asia/Kolkata');

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.studentQuestionProgress.findUnique({
        where: { userId_questionId: { userId: user.id, questionId } },
      });

      const progress = await tx.studentQuestionProgress.upsert({
        where: { userId_questionId: { userId: user.id, questionId } },
        update: {
          status,
          attempts: { increment: 1 },
          solvedAt: status === 'SOLVED' ? new Date() : existing?.solvedAt,
        },
        create: {
          userId: user.id,
          questionId,
          status,
          attempts: 1,
          solvedAt: status === 'SOLVED' ? new Date() : null,
        },
      });

      if (status === 'SOLVED' && existing?.status !== 'SOLVED') {
        await tx.dailyActivity.upsert({
          where: { userId_activityDate: { userId: user.id, activityDate: dateKey } },
          update: { solvedCount: { increment: 1 } },
          create: { userId: user.id, activityDate: dateKey, solvedCount: 1, attemptedCount: 1 },
        });
      } else if (status === 'ATTEMPTED') {
        await tx.dailyActivity.upsert({
          where: { userId_activityDate: { userId: user.id, activityDate: dateKey } },
          update: { attemptedCount: { increment: 1 } },
          create: { userId: user.id, activityDate: dateKey, solvedCount: 0, attemptedCount: 1 },
        });
      }

      await tx.lastLearningPosition.upsert({
        where: { userId: user.id },
        update: {
          sheetSlug: question.sheet?.slug || null,
          topicSlug: question.topic?.slug || null,
          questionId: question.id,
        },
        create: {
          userId: user.id,
          sheetSlug: question.sheet?.slug || null,
          topicSlug: question.topic?.slug || null,
          questionId: question.id,
        },
      });

      return progress;
    });

    return NextResponse.json({ progress: result });
  } catch (err) {
    console.error('Progress update error:', err);
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 });
  }
}
