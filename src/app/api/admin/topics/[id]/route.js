import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';

export async function GET(request, { params }) {
  const { error } = await requirePermission(PERMISSIONS.HIERARCHY_MANAGE);
  if (error) return error;

  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      sheet: { select: { id: true, title: true } },
      subtopics: {
        orderBy: { displayOrder: 'asc' },
        include: { _count: { select: { questions: true } } },
      },
      _count: { select: { subtopics: true, questions: true } },
    },
  });

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  return NextResponse.json({ topic });
}

export async function PATCH(request, { params }) {
  const { user, error } = await requirePermission(PERMISSIONS.HIERARCHY_MANAGE);
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const topic = await prisma.topic.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.displayOrder !== undefined ? { displayOrder: Number(body.displayOrder) } : {}),
    },
  });

  await prisma.adminActivityLog.create({
    data: { adminId: user.id, action: 'UPDATE', entityType: 'topic', entityId: id, details: body },
  });

  return NextResponse.json({ topic });
}
