import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { categorySchema } from '@/lib/validators/content';
import { slugify } from '@/lib/utils';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const categories = await prisma.contentCategory.findMany({
    orderBy: { displayOrder: 'asc' },
    include: { _count: { select: { sheets: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const { name, slug, description, icon, displayOrder, status } = parsed.data;
    const finalSlug = slug ? slugify(slug) : slugify(name);

    const category = await prisma.contentCategory.create({
      data: {
        name,
        slug: finalSlug,
        description: description || null,
        icon: icon || null,
        displayOrder: displayOrder ?? 0,
        status: status || 'PUBLISHED',
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'CREATE_CATEGORY',
        entityType: 'ContentCategory',
        entityId: category.id,
        details: { name: category.name },
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error('Create category error:', err);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 });

  await prisma.contentCategory.delete({ where: { id } });
  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'DELETE_CATEGORY',
      entityType: 'ContentCategory',
      entityId: id,
    },
  });

  return NextResponse.json({ success: true });
}
