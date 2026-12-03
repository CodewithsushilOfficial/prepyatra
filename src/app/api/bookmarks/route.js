import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      question: {
        select: {
          id: true,
          title: true,
          slug: true,
          difficulty: true,
          leetcodeUrl: true,
          sheet: { select: { title: true, slug: true } },
        },
      },
    },
  });

  return NextResponse.json({ bookmarks });
}

export async function POST(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { questionId } = await request.json();
  if (!questionId) return NextResponse.json({ error: 'questionId required' }, { status: 400 });

  const existing = await prisma.bookmark.findUnique({
    where: { userId_questionId: { userId: user.id, questionId } },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ bookmarked: false });
  }

  await prisma.bookmark.create({
    data: { userId: user.id, questionId },
  });
  return NextResponse.json({ bookmarked: true });
}
