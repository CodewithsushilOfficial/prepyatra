import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { slugify } from '@/lib/cms';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const items = await prisma.contentType.findMany({
      include: {
        fields: { orderBy: { displayOrder: 'asc' } },
        _count: { select: { contents: true } },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[GET /api/admin/content-types]', err);
    return NextResponse.json({ error: 'Failed to load content types' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { name, slug: rawSlug, description, icon, allowedChildTypes, fields = [] } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const slug = slugify(rawSlug || name);

    const created = await prisma.contentType.create({
      data: {
        name: name.trim(),
        slug,
        description: description || null,
        icon: icon || null,
        allowedChildTypes: allowedChildTypes || null,
        fields: {
          create: (fields || []).map((f, idx) => ({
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
        },
      },
      include: { fields: { orderBy: { displayOrder: 'asc' } } },
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/content-types]', err);
    return NextResponse.json({ error: 'Failed to create content type' }, { status: 500 });
  }
}
