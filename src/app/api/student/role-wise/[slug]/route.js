import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAuth();
  if (error) return error;

  const { slug } = await params;

  const role = await prisma.role.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: {
      questions: {
        where: { status: 'PUBLISHED' },
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!role) {
    return NextResponse.json({ error: 'Role not found' }, { status: 404 });
  }

  return NextResponse.json({ role });
}
