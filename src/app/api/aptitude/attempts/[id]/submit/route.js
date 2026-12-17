import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function POST(request, { params }) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id: attemptId } = await params;

  const attempt = await prisma.aptitudeAttempt.findFirst({
    where: { id: attemptId, userId: auth.user.id },
    include: {
      result: true,
      test: {
        include: {
          testQuestions: {
            orderBy: { displayOrder: 'asc' },
            include: { question: true },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt) {
    return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
  }

  // Idempotent: if already submitted, return existing result
  if (attempt.status !== 'IN_PROGRESS' && attempt.result) {
    return NextResponse.json({ result: attempt.result });
  }

  const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const test = attempt.test;

  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  const breakdown = {
    EASY: { total: 0, correct: 0, wrong: 0, skipped: 0, marks: 0, marksPerQ: test.easyMarks },
    MEDIUM: { total: 0, correct: 0, wrong: 0, skipped: 0, marks: 0, marksPerQ: test.mediumMarks },
    HARD: { total: 0, correct: 0, wrong: 0, skipped: 0, marks: 0, marksPerQ: test.hardMarks },
  };

  for (const tq of test.testQuestions) {
    const q = tq.question;
    const diff = q.difficulty || 'MEDIUM';
    const qMarks = diff === 'EASY' ? test.easyMarks : diff === 'HARD' ? test.hardMarks : test.mediumMarks;
    breakdown[diff].total++;

    const ans = answerMap.get(q.id);
    if (!ans || !ans.selectedOption) {
      skippedCount++;
      breakdown[diff].skipped++;
    } else if (ans.selectedOption.toUpperCase() === q.correctOption.toUpperCase()) {
      correctCount++;
      score += qMarks;
      breakdown[diff].correct++;
      breakdown[diff].marks += qMarks;
    } else {
      wrongCount++;
      if (test.negativeMarking && test.negativeMarkValue > 0) {
        score -= test.negativeMarkValue;
        breakdown[diff].marks -= test.negativeMarkValue;
      }
      breakdown[diff].wrong++;
    }
  }

  const attemptedCount = correctCount + wrongCount;
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const now = new Date();
  const cappedNow = now > attempt.expiresAt ? attempt.expiresAt : now;
  const timeTakenSeconds = Math.max(0, Math.floor((cappedNow.getTime() - attempt.startedAt.getTime()) / 1000));

  const [, result] = await prisma.$transaction([
    prisma.aptitudeAttempt.update({
      where: { id: attemptId },
      data: {
        status: now > attempt.expiresAt ? 'EXPIRED' : 'SUBMITTED',
        submittedAt: cappedNow,
      },
    }),
    prisma.aptitudeResult.create({
      data: {
        attemptId,
        userId: auth.user.id,
        testId: test.id,
        score: Math.max(0, score),
        maxMarks: test.totalMarks,
        accuracy,
        correctCount,
        wrongCount,
        skippedCount,
        timeTakenSeconds,
        breakdownJson: breakdown,
      },
    }),
  ]);

  return NextResponse.json({ result });
}
