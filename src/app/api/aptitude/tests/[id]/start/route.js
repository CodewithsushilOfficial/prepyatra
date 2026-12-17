import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function POST(request, { params }) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const { id: testIdOrSlug } = await params;

  const test = await prisma.aptitudeTest.findFirst({
    where: {
      status: 'PUBLISHED',
      OR: [{ id: testIdOrSlug.length === 36 ? testIdOrSlug : '00000000-0000-0000-0000-000000000000' }, { slug: testIdOrSlug }],
    },
    select: { id: true, durationMinutes: true, maxAttempts: true },
  });

  if (!test) {
    return NextResponse.json({ error: 'Test not found' }, { status: 404 });
  }

  // Check for existing active attempt
  const existingActive = await prisma.aptitudeAttempt.findFirst({
    where: { userId: auth.user.id, testId: test.id, status: 'IN_PROGRESS' },
    select: { id: true, expiresAt: true },
  });

  if (existingActive && new Date(existingActive.expiresAt) > new Date()) {
    return NextResponse.json({ attemptId: existingActive.id, resumed: true });
  }

  if (test.maxAttempts) {
    const completedCount = await prisma.aptitudeAttempt.count({
      where: { userId: auth.user.id, testId: test.id, status: { in: ['SUBMITTED', 'EXPIRED'] } },
    });
    if (completedCount >= test.maxAttempts) {
      return NextResponse.json({ error: 'Maximum attempts reached for this test' }, { status: 403 });
    }
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + test.durationMinutes * 60 * 1000);

  const attempt = await prisma.aptitudeAttempt.create({
    data: {
      userId: auth.user.id,
      testId: test.id,
      status: 'IN_PROGRESS',
      startedAt: now,
      expiresAt,
    },
    select: { id: true },
  });

  return NextResponse.json({ attemptId: attempt.id, resumed: false }, { status: 201 });
}
