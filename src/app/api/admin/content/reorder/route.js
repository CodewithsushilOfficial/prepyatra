import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function PATCH(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { items } = await request.json();
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'items array is required' }, { status: 400 });
    }

    await prisma.$transaction(
      items.map((item) =>
        prisma.content.update({
          where: { id: item.id },
          data: { sortOrder: Number(item.sortOrder) || 0 },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[PATCH /api/admin/content/reorder]', err);
    return NextResponse.json({ error: 'Failed to reorder content' }, { status: 500 });
  }
}
