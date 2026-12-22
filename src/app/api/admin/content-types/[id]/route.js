import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { slugify } from '@/lib/cms';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const item = await prisma.contentType.findUnique({
      where: { id },
      include: {
        fields: { orderBy: { displayOrder: 'asc' } },
        _count: { select: { contents: true } },
      },
    });
    if (!item) {
      return NextResponse.json({ error: 'Content type not found' }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    console.error('[GET /api/admin/content-types/:id]', err);
    return NextResponse.json({ error: 'Failed to load content type' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await request.json();
    const { name, description, icon, allowedChildTypes, fields } = body;

    const updated = await prisma.$transaction(async (tx) => {
      const ct = await tx.contentType.update({
        where: { id },
        data: {
          ...(name !== undefined ? { name: name.trim() } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(icon !== undefined ? { icon } : {}),
          ...(allowedChildTypes !== undefined ? { allowedChildTypes } : {}),
        },
      });

      if (Array.isArray(fields)) {
        await tx.contentField.deleteMany({ where: { contentTypeId: id } });
        if (fields.length > 0) {
          await tx.contentField.createMany({
            data: fields.map((f, idx) => ({
              contentTypeId: id,
              name: slugify(f.name || f.label).replace(/-/g, '_'),
              label: f.label,
              fieldType: f.fieldType || 'TEXT',
              placeholder: f.placeholder || null,
              required: Boolean(f.required),
              defaultValue: f.defaultValue || null,
              helpText: f.helpText || null,
              options: f.options || null,
              visibilityRule: f.visibilityRule || null,
              displayOrder: f.displayOrder ?? idx,
            })),
          });
        }
      }

      return tx.contentType.findUnique({
        where: { id: ct.id },
        include: { fields: { orderBy: { displayOrder: 'asc' } } },
      });
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[PATCH /api/admin/content-types/:id]', err);
    return NextResponse.json({ error: 'Failed to update content type' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    await prisma.contentType.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('[DELETE /api/admin/content-types/:id]', err);
    return NextResponse.json(
      { error: 'Cannot delete content type that still has content' },
      { status: 400 }
    );
  }
}
