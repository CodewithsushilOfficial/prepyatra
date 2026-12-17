import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request, { params }) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id: attemptId } = await params;

  const attempt = await prisma.aptitudeAttempt.findFirst({
    where: { id: attemptId, userId: auth.user.id },
    include: {
      result: true,
      test: {
        include: {
          topic: { select: { name: true, slug: true } },
          testQuestions: {
            orderBy: { displayOrder: 'asc' },
            include: { question: true },
          },
        },
      },
      answers: true,
    },
  });

  if (!attempt || !attempt.result) {
    return NextResponse.json({ error: 'Result not found' }, { status: 404 });
  }

  const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));
  const showExplanations = attempt.test.showExplanations;

  const review = attempt.test.testQuestions.map((tq, idx) => {
    const q = tq.question;
    const ans = answerMap.get(q.id);
    const selectedOption = ans?.selectedOption || null;
    const isCorrect = selectedOption ? selectedOption.toUpperCase() === q.correctOption.toUpperCase() : false;
    const status = !selectedOption ? 'SKIPPED' : isCorrect ? 'CORRECT' : 'WRONG';
    const qMarks =
      q.difficulty === 'EASY'
        ? attempt.test.easyMarks
        : q.difficulty === 'HARD'
        ? attempt.test.hardMarks
        : attempt.test.mediumMarks;

    return {
      number: idx + 1,
      id: q.id,
      questionText: q.questionText,
      difficulty: q.difficulty,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      selectedOption,
      correctOption: q.correctOption,
      status,
      marksAwarded: status === 'CORRECT' ? qMarks : 0,
      explanation: showExplanations ? q.explanation : null,
      codeSnippet: q.codeSnippet,
      imageUrl: q.imageUrl,
    };
  });

  return NextResponse.json({
    result: attempt.result,
    test: {
      id: attempt.test.id,
      title: attempt.test.title,
      slug: attempt.test.slug,
      topic: attempt.test.topic,
    },
    review,
  });
}
