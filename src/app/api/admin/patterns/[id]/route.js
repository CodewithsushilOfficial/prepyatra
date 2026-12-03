import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  const pattern = await prisma.pattern.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          question: {
            select: {
              id: true,
              title: true,
              slug: true,
              difficulty: true,
              status: true,
              leetcodeUrl: true,
              gfgUrl: true,
              youtubeUrl: true,
              displayOrder: true,
            },
          },
        },
        orderBy: { question: { displayOrder: 'asc' } },
      },
    },
  });

  if (!pattern) {
    return NextResponse.json({ error: 'Pattern not found' }, { status: 404 });
  }

  return NextResponse.json({
    pattern: {
      id: pattern.id,
      name: pattern.name,
      slug: pattern.slug,
      description: pattern.description,
      displayOrder: pattern.displayOrder,
      status: pattern.status,
    },
    questions: pattern.questions.map((m) => m.question),
  });
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = await prisma.pattern.update({
      where: { id },
      data: {
        ...(body.name ? { name: body.name } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.displayOrder !== undefined ? { displayOrder: Number(body.displayOrder) || 0 } : {}),
        ...(body.status ? { status: body.status } : {}),
      },
    });
    return NextResponse.json({ pattern: updated });
  } catch (err) {
    console.error('Update pattern error:', err);
    return NextResponse.json({ error: 'Failed to update pattern' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id: patternId } = await params;
  const { searchParams } = new URL(request.url);
  const questionId = searchParams.get('questionId');

  if (!questionId) {
    return NextResponse.json({ error: 'questionId is required' }, { status: 400 });
  }

  await prisma.questionPatternMap.delete({
    where: { questionId_patternId: { questionId, patternId } },
  });

  return NextResponse.json({ success: true });
}
