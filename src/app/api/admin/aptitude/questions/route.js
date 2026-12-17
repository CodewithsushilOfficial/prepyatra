import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const topicId = searchParams.get('topicId');
  const difficulty = searchParams.get('difficulty');
  const search = (searchParams.get('search') || '').trim();

  const questions = await prisma.aptitudeQuestion.findMany({
    where: {
      ...(topicId ? { topicId } : {}),
      ...(difficulty ? { difficulty } : {}),
      ...(search ? { questionText: { contains: search, mode: 'insensitive' } } : {}),
    },
    take: 100,
    orderBy: { createdAt: 'desc' },
    include: {
      topic: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ questions });
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();

  // Bulk import support
  if (Array.isArray(body.questions)) {
    const { topicId, testId, questions } = body;
    if (!topicId) return NextResponse.json({ error: 'topicId is required' }, { status: 400 });

    const created = [];
    for (const q of questions) {
      if (!q.questionText || !q.optionA || !q.optionB || !q.optionC || !q.optionD || !q.correctOption) continue;
      const row = await prisma.aptitudeQuestion.create({
        data: {
          topicId,
          questionText: q.questionText,
          difficulty: (q.difficulty || 'MEDIUM').toUpperCase(),
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctOption: q.correctOption.toUpperCase(),
          explanation: q.explanation || null,
          marks: Number(q.marks || 1),
          status: 'PUBLISHED',
        },
        select: { id: true },
      });
      created.push(row.id);
    }

    if (testId && created.length > 0) {
      await prisma.aptitudeTestQuestion.createMany({
        data: created.map((questionId, idx) => ({ testId, questionId, displayOrder: idx + 1 })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json({ imported: created.length }, { status: 201 });
  }

  const { topicId, testId, questionText, difficulty = 'MEDIUM', optionA, optionB, optionC, optionD, correctOption, explanation, hint, codeSnippet, marks = 1 } = body;
  if (!topicId || !questionText || !optionA || !optionB || !optionC || !optionD || !correctOption) {
    return NextResponse.json({ error: 'All question fields and options are required' }, { status: 400 });
  }

  const question = await prisma.aptitudeQuestion.create({
    data: {
      topicId,
      questionText,
      difficulty: difficulty.toUpperCase(),
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption: correctOption.toUpperCase(),
      explanation: explanation || null,
      hint: hint || null,
      codeSnippet: codeSnippet || null,
      marks: Number(marks),
      status: 'PUBLISHED',
    },
  });

  if (testId) {
    const count = await prisma.aptitudeTestQuestion.count({ where: { testId } });
    await prisma.aptitudeTestQuestion.create({
      data: { testId, questionId: question.id, displayOrder: count + 1 },
    });
  }

  return NextResponse.json({ question }, { status: 201 });
}

export async function PATCH(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  const question = await prisma.aptitudeQuestion.update({
    where: { id },
    data: updates,
  });
  return NextResponse.json({ question });
}

export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  await prisma.aptitudeQuestion.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
