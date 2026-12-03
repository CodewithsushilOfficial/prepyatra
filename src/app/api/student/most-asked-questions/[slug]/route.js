import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAuth();
  if (error) return error;

  const { slug } = await params;

  const technology = await prisma.interviewCategory.findFirst({
    where: { slug: slug.toLowerCase(), status: 'PUBLISHED' },
    include: {
      questions: {
        where: { status: 'PUBLISHED' },
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!technology) {
    return NextResponse.json({ error: 'Technology not found' }, { status: 404 });
  }

  return NextResponse.json({ technology });
}
