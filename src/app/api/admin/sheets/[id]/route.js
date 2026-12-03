import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requirePermission, PERMISSIONS } from '@/lib/permissions';

export async function GET(request, { params }) {
  const { error } = await requirePermission(PERMISSIONS.SHEETS_MANAGE);
  if (error) return error;

  const { id } = await params;
  const sheet = await prisma.sheet.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
      topics: {
        orderBy: { displayOrder: 'asc' },
        include: {
          _count: { select: { subtopics: true, questions: true } },
          subtopics: {
            orderBy: { displayOrder: 'asc' },
            include: { _count: { select: { questions: true } } },
          },
        },
      },
      _count: { select: { topics: true, questions: true } },
    },
  });

  if (!sheet) {
    return NextResponse.json({ error: 'Sheet not found' }, { status: 404 });
  }

  return NextResponse.json({ sheet });
}

export async function PATCH(request, { params }) {
  const { user, error } = await requirePermission(PERMISSIONS.SHEETS_MANAGE);
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const desc = body.description !== undefined ? body.description : body.shortDesc;

  const sheet = await prisma.sheet.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(desc !== undefined ? { description: desc } : {}),
      ...(body.educator !== undefined ? { educator: body.educator } : {}),
      ...(body.thumbnailUrl !== undefined ? { thumbnailUrl: body.thumbnailUrl } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.isFeatured !== undefined ? { isFeatured: body.isFeatured } : {}),
    },
  });

  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'UPDATE',
      entityType: 'sheet',
      entityId: id,
      details: body,
    },
  });

  return NextResponse.json({ sheet });
}

export async function DELETE(request, { params }) {
  const { user, error } = await requirePermission(PERMISSIONS.SHEETS_MANAGE);
  if (error) return error;

  const { id } = await params;
  const sheet = await prisma.sheet.update({
    where: { id },
    data: { status: 'ARCHIVED' },
  });

  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'ARCHIVE',
      entityType: 'sheet',
      entityId: id,
    },
  });

  return NextResponse.json({ sheet });
}
