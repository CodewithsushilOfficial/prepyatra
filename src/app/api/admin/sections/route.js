import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { sectionSchema } from '@/lib/validators/content';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';

  const items = await prisma.sheetSection.findMany({
    where: search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { slug: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    take: 100,
    include: {
      sheet: { select: { title: true, slug: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = sectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const data = parsed.data;
    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.title);

    const section = await prisma.sheetSection.create({
      data: {
        sheetId: data.sheetId,
        title: data.title,
        slug: finalSlug,
        description: data.description || null,
        displayOrder: data.displayOrder ?? 0,
        status: data.status || 'PUBLISHED',
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'CREATE_SECTION',
        entityType: 'SheetSection',
        entityId: section.id,
        details: { title: section.title },
      },
    });

    return NextResponse.json({ section }, { status: 201 });
  } catch (err) {
    console.error('Create section error:', err);
    return NextResponse.json({ error: 'Failed to create section' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Section ID required' }, { status: 400 });

  await prisma.sheetSection.delete({ where: { id } });
  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'DELETE_SECTION',
      entityType: 'SheetSection',
      entityId: id,
    },
  });

  return NextResponse.json({ success: true });
}
