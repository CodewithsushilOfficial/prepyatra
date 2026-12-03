import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';

export async function GET(request, { params }) {
  const { error } = await requirePermission(PERMISSIONS.HIERARCHY_MANAGE);
  if (error) return error;

  const { id } = await params;
  const subtopic = await prisma.subtopic.findUnique({
    where: { id },
    include: {
      topic: {
        select: {
          id: true,
          title: true,
          sheet: { select: { id: true, title: true } },
        },
      },
      questions: {
        orderBy: { displayOrder: 'asc' },
        include: { links: true },
      },
    },
  });

  if (!subtopic) {
    return NextResponse.json({ error: 'Subtopic not found' }, { status: 404 });
  }

  return NextResponse.json({ subtopic });
}
