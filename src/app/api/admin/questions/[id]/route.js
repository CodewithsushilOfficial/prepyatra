import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';

export async function GET(request, { params }) {
  const { error } = await requirePermission(PERMISSIONS.QUESTIONS_MANAGE);
  if (error) return error;

  const { id } = await params;
  const question = await prisma.question.findUnique({
    where: { id },
    include: {
      sheet: { select: { id: true, title: true } },
      topic: { select: { id: true, title: true } },
      subtopic: { select: { id: true, title: true } },
      links: true,
    },
  });

  if (!question) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 });
  }

  return NextResponse.json({ question });
}

export async function PATCH(request, { params }) {
  const { user, error } = await requirePermission(PERMISSIONS.QUESTIONS_MANAGE);
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const question = await prisma.$transaction(async (tx) => {
    const updated = await tx.question.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.problemStatement !== undefined ? { problemStatement: body.problemStatement } : {}),
        ...(body.difficulty !== undefined ? { difficulty: body.difficulty } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.displayOrder !== undefined ? { displayOrder: Number(body.displayOrder) } : {}),
      },
    });

    if (Array.isArray(body.links)) {
      await tx.questionLink.deleteMany({ where: { questionId: id } });
      const validLinks = body.links.filter((l) => l.url && l.url.trim());
      if (validLinks.length > 0) {
        await tx.questionLink.createMany({
          data: validLinks.map((l) => ({
            questionId: id,
            platform: l.platform || 'OTHER',
            url: l.url.trim(),
            label: l.label || l.platform || 'Link',
          })),
        });
      }
    }

    await tx.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'UPDATE',
        entityType: 'question',
        entityId: id,
        details: { title: body.title, status: body.status, difficulty: body.difficulty },
      },
    });

    return updated;
  });

  return NextResponse.json({ question });
}

export async function DELETE(request, { params }) {
  const { user, error } = await requirePermission(PERMISSIONS.QUESTIONS_MANAGE);
  if (error) return error;

  const { id } = await params;
  const question = await prisma.question.update({
    where: { id },
    data: { status: 'ARCHIVED' },
  });

  await prisma.adminActivityLog.create({
    data: { adminId: user.id, action: 'ARCHIVE', entityType: 'question', entityId: id },
  });

  return NextResponse.json({ question });
}
