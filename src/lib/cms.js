import prisma from '@/lib/prisma';

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function generateUniqueSlug(baseTitle, excludeId = null) {
  const base = slugify(baseTitle) || 'content';
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.content.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || (excludeId && existing.id === excludeId)) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export async function recordContentRevision(entityId, snapshot, changedBy = null) {
  try {
    await prisma.contentRevision.create({
      data: {
        entityType: 'CMS_CONTENT',
        entityId,
        snapshot,
        changedBy,
      },
    });
  } catch (err) {
    console.error('[recordContentRevision]', err);
  }
}

export async function isContentVisibleToStudent(contentId) {
  let currentId = contentId;
  const visited = new Set();

  while (currentId) {
    if (visited.has(currentId)) return false;
    visited.add(currentId);

    const node = await prisma.content.findUnique({
      where: { id: currentId },
      select: { status: true, deletedAt: true, parentId: true },
    });

    if (!node || node.deletedAt || node.status !== 'PUBLISHED') {
      return false;
    }
    currentId = node.parentId;
  }

  return true;
}
