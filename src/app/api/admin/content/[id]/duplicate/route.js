import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { generateUniqueSlug } from '@/lib/cms';

export async function POST(_request, { params }) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const source = await prisma.content.findUnique({
      where: { id },
      include: { fieldValues: true },
    });

    if (!source) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    const newTitle = `${source.title} (Copy)`;
    const newSlug = await generateUniqueSlug(newTitle);

    const duplicated = await prisma.$transaction(async (tx) => {
      const created = await tx.content.create({
        data: {
          title: newTitle,
          slug: newSlug,
          shortDescription: source.shortDescription,
          description: source.description,
          body: source.body,
          contentTypeId: source.contentTypeId,
          parentId: source.parentId,
          thumbnailUrl: source.thumbnailUrl,
          coverImageUrl: source.coverImageUrl,
          tags: source.tags,
          category: source.category,
          seoTitle: source.seoTitle,
          seoDescription: source.seoDescription,
          metadata: source.metadata,
          status: 'DRAFT',
          sortOrder: source.sortOrder + 1,
          createdBy: user?.id || null,
          updatedBy: user?.id || null,
        },
      });

      if (source.fieldValues.length > 0) {
        await tx.contentFieldValue.createMany({
          data: source.fieldValues.map((fv) => ({
            contentId: created.id,
            fieldId: fv.fieldId,
            value: fv.value,
          })),
        });
      }

      return created;
    });

    return NextResponse.json({ item: duplicated }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/content/:id/duplicate]', err);
    return NextResponse.json({ error: 'Failed to duplicate content' }, { status: 500 });
  }
}
