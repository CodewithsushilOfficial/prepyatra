import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function PATCH(request, { params }) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id: attemptId } = await params;
  const body = await request.json();
  const { questionId, selectedOption, isMarkedReview, isVisited } = body;

  if (!questionId) {
    return NextResponse.json({ error: 'questionId is required' }, { status: 400 });
  }

  const attempt = await prisma.aptitudeAttempt.findFirst({
    where: { id: attemptId, userId: auth.user.id },
    select: { id: true, status: true, expiresAt: true },
  });

  if (!attempt) {
    return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
  }
  if (attempt.status !== 'IN_PROGRESS') {
    return NextResponse.json({ error: 'Attempt already submitted' }, { status: 400 });
  }

  const updateData = { answeredAt: new Date() };
  if (selectedOption !== undefined) updateData.selectedOption = selectedOption;
  if (isMarkedReview !== undefined) updateData.isMarkedReview = Boolean(isMarkedReview);
  if (isVisited !== undefined) updateData.isVisited = Boolean(isVisited);

  const saved = await prisma.aptitudeAttemptAnswer.upsert({
    where: { attemptId_questionId: { attemptId, questionId } },
    update: updateData,
    create: {
      attemptId,
      questionId,
      selectedOption: selectedOption ?? null,
      isMarkedReview: Boolean(isMarkedReview),
      isVisited: isVisited !== undefined ? Boolean(isVisited) : true,
    },
  });

  return NextResponse.json({ answer: saved });
}
