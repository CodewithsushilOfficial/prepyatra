import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request, { params }) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id } = await params;

  const attempt = await prisma.aptitudeAttempt.findFirst({
    where: { id, userId: auth.user.id },
    select: {
      id: true,
      status: true,
      startedAt: true,
      expiresAt: true,
      submittedAt: true,
      test: {
        select: {
          id: true,
          title: true,
          slug: true,
          durationMinutes: true,
          totalQuestions: true,
          totalMarks: true,
          easyMarks: true,
          mediumMarks: true,
          hardMarks: true,
          topic: { select: { name: true, slug: true } },
          testQuestions: {
            orderBy: { displayOrder: 'asc' },
            select: {
              displayOrder: true,
              question: {
                select: {
                  id: true,
                  questionText: true,
                  difficulty: true,
                  optionA: true,
                  optionB: true,
                  optionC: true,
                  optionD: true,
                  hint: true,
                  codeSnippet: true,
                  imageUrl: true,
                  marks: true,
                },
              },
            },
          },
        },
      },
      answers: {
        select: {
          questionId: true,
          selectedOption: true,
          isMarkedReview: true,
          isVisited: true,
        },
      },
    },
  });

  if (!attempt) {
    return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
  }

  const remainingSeconds = Math.max(0, Math.floor((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
  const answerMap = {};
  for (const a of attempt.answers) {
    answerMap[a.questionId] = a;
  }

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      status: attempt.status,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      remainingSeconds,
      test: {
        id: attempt.test.id,
        title: attempt.test.title,
        slug: attempt.test.slug,
        durationMinutes: attempt.test.durationMinutes,
        totalQuestions: attempt.test.totalQuestions,
        totalMarks: attempt.test.totalMarks,
        easyMarks: attempt.test.easyMarks,
        mediumMarks: attempt.test.mediumMarks,
        hardMarks: attempt.test.hardMarks,
        topic: attempt.test.topic,
      },
      questions: attempt.test.testQuestions.map((tq) => tq.question),
      answers: answerMap,
    },
  });
}
