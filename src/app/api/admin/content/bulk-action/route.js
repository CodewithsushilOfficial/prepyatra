import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function POST(request) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  try {
    const { action, ids } = await request.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'ids array is required' }, { status: 400 });
    }

    const updatedBy = user?.id || null;

    if (action === 'publish') {
      await prisma.content.updateMany({
        where: { id: { in: ids } },
        data: { status: 'PUBLISHED', publishedAt: new Date(), updatedBy },
      });
    } else if (action === 'unpublish') {
      await prisma.content.updateMany({
        where: { id: { in: ids } },
        data: { status: 'UNPUBLISHED', updatedBy },
      });
    } else if (action === 'archive') {
      await prisma.content.updateMany({
        where: { id: { in: ids } },
        data: { status: 'ARCHIVED', updatedBy },
      });
    } else if (action === 'delete') {
      await prisma.content.updateMany({
        where: { id: { in: ids } },
        data: { deletedAt: new Date(), updatedBy },
      });
    } else if (action === 'restore') {
      await prisma.content.updateMany({
        where: { id: { in: ids } },
        data: { deletedAt: null, updatedBy },
      });
    } else {
      return NextResponse.json({ error: 'Invalid bulk action' }, { status: 400 });
    }

    return NextResponse.json({ success: true, count: ids.length });
  } catch (err) {
    console.error('[POST /api/admin/content/bulk-action]', err);
    return NextResponse.json({ error: 'Bulk action failed' }, { status: 500 });
  }
}
