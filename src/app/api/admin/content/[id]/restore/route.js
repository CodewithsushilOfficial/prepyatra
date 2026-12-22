import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function POST(_request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const restored = await prisma.content.update({
      where: { id },
      data: {
        deletedAt: null,
        updatedBy: user?.id || null,
      },
    });
    return NextResponse.json({ item: restored });
  } catch (err) {
    console.error('[POST /api/admin/content/:id/restore]', err);
    return NextResponse.json({ error: 'Failed to restore content' }, { status: 500 });
  }
}
