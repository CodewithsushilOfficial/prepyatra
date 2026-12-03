import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { topicSchema } from '@/lib/validators/content';
import { slugify } from '@/lib/utils';

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = topicSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const data = parsed.data;
    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.title);

    const topic = await prisma.topic.create({
      data: {
        sheetId: data.sheetId,
        sectionId: data.sectionId || null,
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
        action: 'CREATE_TOPIC',
        entityType: 'Topic',
        entityId: topic.id,
        details: { title: topic.title },
      },
    });

    return NextResponse.json({ topic }, { status: 201 });
  } catch (err) {
    console.error('Create topic error:', err);
    return NextResponse.json({ error: 'Failed to create topic' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Topic ID required' }, { status: 400 });

  await prisma.topic.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
