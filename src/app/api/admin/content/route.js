puimport { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { generateUniqueSlug, recordContentRevision } from '@/lib/cms';

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') || '').trim();
    const contentTypeId = searchParams.get('contentTypeId') || '';
    const status = searchParams.get('status') || '';
    const parentIdParam = searchParams.get('parentId');
    const includeDeleted = searchParams.get('includeDeleted') === 'true';
    const page = Math.max(1, Number(searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 25)));

    const where = {
      deletedAt: includeDeleted ? { not: null } : null,
      ...(contentTypeId ? { contentTypeId } : {}),
      ...(status ? { status } : {}),
      ...(parentIdParam === 'root'
        ? { parentId: null }
        : parentIdParam
        ? { parentId: parentIdParam }
        : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
              { shortDescription: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total, counts] = await Promise.all([
      prisma.content.findMany({
        where,
        include: {
          contentType: { select: { id: true, name: true, slug: true, icon: true } },
          parent: { select: { id: true, title: true, slug: true } },
          _count: { select: { children: true } },
        },
        orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.content.count({ where }),
      prisma.content.groupBy({
        by: ['status'],
        where: { deletedAt: null },
        _count: { _all: true },
      }),
    ]);

    const deletedCount = await prisma.content.count({
      where: { deletedAt: { not: null } },
    });

    const summary = {
      total: 0,
      published: 0,
      draft: 0,
      unpublished: 0,
      archived: 0,
      deleted: deletedCount,
    };
    for (const c of counts) {
      summary.total += c._count._all;
      if (c.status === 'PUBLISHED') summary.published = c._count._all;
      if (c.status === 'DRAFT') summary.draft = c._count._all;
      if (c.status === 'UNPUBLISHED') summary.unpublished = c._count._all;
      if (c.status === 'ARCHIVED') summary.archived = c._count._all;
    }

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      summary,
    });
  } catch (err) {
    console.error('[GET /api/admin/content]', err);
    return NextResponse.json({ error: 'Failed to load content' }, { status: 500 });
  }
}

export async function POST(request) {
  const { error, user } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const {
      title,
      slug: rawSlug,
      shortDescription,
      description,
      body: contentBody,
      contentTypeId,
      parentId,
      thumbnailUrl,
      coverImageUrl,
      tags,
      category,
      seoTitle,
      seoDescription,
      metadata,
      status = 'DRAFT',
      sortOrder = 0,
      fieldValues = {},
    } = body;

    if (!title || !contentTypeId) {
      return NextResponse.json(
        { error: 'Title and contentTypeId are required' },
        { status: 400 }
      );
    }

    const slug = await generateUniqueSlug(rawSlug || title);

    const created = await prisma.$transaction(async (tx) => {
      const content = await tx.content.create({
        data: {
          title: title.trim(),
          slug,
          shortDescription: shortDescription || null,
          description: description || null,
          body: contentBody || null,
          contentTypeId,
          parentId: parentId || null,
          thumbnailUrl: thumbnailUrl || null,
          coverImageUrl: coverImageUrl || null,
          tags: tags || null,
          category: category || null,
          seoTitle: seoTitle || null,
          seoDescription: seoDescription || null,
          metadata: metadata || null,
          status,
          sortOrder: Number(sortOrder) || 0,
          createdBy: user?.id || null,
          updatedBy: user?.id || null,
          publishedAt: status === 'PUBLISHED' ? new Date() : null,
        },
      });

      const entries = Object.entries(fieldValues || {});
      if (entries.length > 0) {
        await tx.contentFieldValue.createMany({
          data: entries.map(([fieldId, value]) => ({
            contentId: content.id,
            fieldId,
            value,
          })),
        });
      }

      return content;
    });

    await recordContentRevision(created.id, created, user?.id);

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/content]', err);
    return NextResponse.json({ error: 'Failed to create content' }, { status: 500 });
  }
}
