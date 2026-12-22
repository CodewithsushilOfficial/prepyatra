import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { recordContentRevision } from '@/lib/cms';

export async function POST(_request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const updated = await prisma.content.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        updatedBy: user?.id || null,
      },
    });
    await recordContentRevision(id, updated, user?.id);
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[POST /api/admin/content/:id/publish]', err);
    return NextResponse.json({ error: 'Failed to publish content' }, { status: 500 });
  }
}
