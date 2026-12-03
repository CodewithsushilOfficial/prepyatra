import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { sheetSchema } from '@/lib/validators/content';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get('categoryId');
  const type = searchParams.get('type');

  const where =
    type === 'sql'
      ? { slug: 'sql-sheet-110' }
      : type === 'system-design'
      ? { slug: 'system-design-sheet-32' }
      : {
          slug: { notIn: ['company-wise-dsa-master', 'sql-sheet-110', 'system-design-sheet-32'] },
          ...(categoryId ? { categoryId } : {}),
        };

  const sheets = await prisma.sheet.findMany({
    where,
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      _count: { select: { sections: true, topics: true, questions: true } },
    },
  });

  return NextResponse.json({ sheets });
}

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = sheetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const data = parsed.data;
    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.title);

    const sheet = await prisma.sheet.create({
      data: {
        categoryId: data.categoryId,
        title: data.title,
        slug: finalSlug,
        description: data.description || null,
        educator: data.educator || null,
        thumbnailUrl: data.thumbnailUrl || null,
        isFeatured: data.isFeatured ?? false,
        displayOrder: data.displayOrder ?? 0,
        status: data.status || 'DRAFT',
        createdBy: user.id,
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'CREATE_SHEET',
        entityType: 'Sheet',
        entityId: sheet.id,
        details: { title: sheet.title },
      },
    });

    return NextResponse.json({ sheet }, { status: 201 });
  } catch (err) {
    console.error('Create sheet error:', err);
    return NextResponse.json({ error: 'Failed to create sheet' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { id, ...rest } = body;
    if (!id) return NextResponse.json({ error: 'Sheet ID required' }, { status: 400 });

    const sheet = await prisma.sheet.update({
      where: { id },
      data: {
        ...rest,
        updatedBy: user.id,
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'UPDATE_SHEET',
        entityType: 'Sheet',
        entityId: sheet.id,
        details: { title: sheet.title, status: sheet.status },
      },
    });

    return NextResponse.json({ sheet });
  } catch (err) {
    console.error('Update sheet error:', err);
    return NextResponse.json({ error: 'Failed to update sheet' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Sheet ID required' }, { status: 400 });

  await prisma.sheet.delete({ where: { id } });
  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'DELETE_SHEET',
      entityType: 'Sheet',
      entityId: id,
    },
  });

  return NextResponse.json({ success: true });
}
