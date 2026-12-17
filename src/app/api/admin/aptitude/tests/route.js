import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const topicId = searchParams.get('topicId');

  const tests = await prisma.aptitudeTest.findMany({
    where: topicId ? { topicId } : undefined,
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      topic: { select: { id: true, name: true, slug: true } },
      _count: { select: { testQuestions: true, attempts: true } },
    },
  });

  return NextResponse.json({ tests });
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { title, topicId, description, instructions, durationMinutes = 30, totalQuestions = 30, totalMarks = 60, status = 'PUBLISHED' } = body;
  if (!title || !topicId) {
    return NextResponse.json({ error: 'title and topicId are required' }, { status: 400 });
  }

  const slug = body.slug ? slugify(body.slug) : `${slugify(title)}-${Date.now()}`;
  const test = await prisma.aptitudeTest.create({
    data: {
      title: title.trim(),
      slug,
      topicId,
      description: description || null,
      instructions: instructions || null,
      durationMinutes: Number(durationMinutes),
      totalQuestions: Number(totalQuestions),
      totalMarks: Number(totalMarks),
      status,
    },
  });

  return NextResponse.json({ test }, { status: 201 });
}

export async function PATCH(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  const test = await prisma.aptitudeTest.update({
    where: { id },
    data: updates,
  });

  return NextResponse.json({ test });
}

export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  await prisma.aptitudeTest.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
