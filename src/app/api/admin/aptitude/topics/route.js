import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const [categories, topics] = await Promise.all([
    prisma.aptitudeCategory.findMany({ orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }] }),
    prisma.aptitudeTopic.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { tests: true, questions: true } },
      },
    }),
  ]);

  return NextResponse.json({ categories, topics });
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { name, categoryId, description, iconName, status = 'PUBLISHED', displayOrder = 0 } = body;
  if (!name || !categoryId) {
    return NextResponse.json({ error: 'name and categoryId are required' }, { status: 400 });
  }

  const slug = body.slug ? slugify(body.slug) : slugify(name);
  const topic = await prisma.aptitudeTopic.create({
    data: { name: name.trim(), slug, categoryId, description: description || null, iconName: iconName || null, status, displayOrder },
  });
  return NextResponse.json({ topic }, { status: 201 });
}

export async function PATCH(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  const topic = await prisma.aptitudeTopic.update({
    where: { id },
    data: updates,
  });
  return NextResponse.json({ topic });
}

export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  await prisma.aptitudeTopic.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
