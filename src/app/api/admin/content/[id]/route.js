import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { generateUniqueSlug, recordContentRevision } from '@/lib/cms';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const item = await prisma.content.findUnique({
      where: { id },
      include: {
        contentType: {
          include: {
            fields: { orderBy: { displayOrder: 'asc' } },
          },
        },
        parent: { select: { id: true, title: true, slug: true } },
        children: {
          where: { deletedAt: null },
          include: {
            contentType: { select: { id: true, name: true, slug: true, icon: true } },
            _count: { select: { children: true } },
          },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
        fieldValues: true,
      },
    });

    if (!item) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    const revisions = await prisma.contentRevision.findMany({
      where: { entityType: 'CMS_CONTENT', entityId: id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return NextResponse.json({ item, revisions });
  } catch (err) {
    console.error('[GET /api/admin/content/:id]', err);
    return NextResponse.json({ error: 'Failed to load content' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await request.json();
    const {
      title,
      slug: rawSlug,
      shortDescription,
      description,
      body: contentBody,
      parentId,
      thumbnailUrl,
      coverImageUrl,
      tags,
      category,
      seoTitle,
      seoDescription,
      metadata,
      status,
      sortOrder,
      fieldValues,
    } = body;

    const existing = await prisma.content.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    const nextSlug =
      rawSlug !== undefined
        ? await generateUniqueSlug(rawSlug || title || existing.title, id)
        : undefined;

    const updated = await prisma.$transaction(async (tx) => {
      const content = await tx.content.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title: title.trim() } : {}),
          ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
          ...(shortDescription !== undefined ? { shortDescription } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(contentBody !== undefined ? { body: contentBody } : {}),
          ...(parentId !== undefined ? { parentId: parentId || null } : {}),
          ...(thumbnailUrl !== undefined ? { thumbnailUrl } : {}),
          ...(coverImageUrl !== undefined ? { coverImageUrl } : {}),
          ...(tags !== undefined ? { tags } : {}),
          ...(category !== undefined ? { category } : {}),
          ...(seoTitle !== undefined ? { seoTitle } : {}),
          ...(seoDescription !== undefined ? { seoDescription } : {}),
          ...(metadata !== undefined ? { metadata } : {}),
          ...(status !== undefined
            ? {
                status,
                ...(status === 'PUBLISHED' && !existing.publishedAt
                  ? { publishedAt: new Date() }
                  : {}),
              }
            : {}),
          ...(sortOrder !== undefined ? { sortOrder: Number(sortOrder) || 0 } : {}),
          updatedBy: user?.id || null,
        },
      });

      if (fieldValues && typeof fieldValues === 'object') {
        for (const [fieldId, value] of Object.entries(fieldValues)) {
          await tx.contentFieldValue.upsert({
            where: { contentId_fieldId: { contentId: id, fieldId } },
            create: { contentId: id, fieldId, value },
            update: { value },
          });
        }
      }

      return content;
    });

    await recordContentRevision(id, updated, user?.id);

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[PATCH /api/admin/content/:id]', err);
    return NextResponse.json({ error: 'Failed to update content' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const permanent = searchParams.get('permanent') === 'true';

  try {
    if (permanent) {
      await prisma.content.delete({ where: { id } });
      return NextResponse.json({ deleted: true, permanent: true });
    }

    const updated = await prisma.content.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return NextResponse.json({ deleted: true, item: updated });
  } catch (err) {
    console.error('[DELETE /api/admin/content/:id]', err);
    return NextResponse.json({ error: 'Failed to delete content' }, { status: 500 });
  }
}
