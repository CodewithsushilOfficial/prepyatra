import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { subtopicSchema } from '@/lib/validators/content';
import { slugify } from '@/lib/utils';

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = subtopicSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const data = parsed.data;
    const finalSlug = data.slug ? slugify(data.slug) : slugify(data.title);

    const subtopic = await prisma.subtopic.create({
      data: {
        topicId: data.topicId,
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
        action: 'CREATE_SUBTOPIC',
        entityType: 'Subtopic',
        entityId: subtopic.id,
        details: { title: subtopic.title },
      },
    });

    return NextResponse.json({ subtopic }, { status: 201 });
  } catch (err) {
    console.error('Create subtopic error:', err);
    return NextResponse.json({ error: 'Failed to create subtopic' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Subtopic ID required' }, { status: 400 });

  await prisma.subtopic.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
