import prisma from '@/lib/prisma';

/**
 * Generates a clean, lowercase, URL-safe slug from any title.
 */
export function generateSlug(title) {
  if (!title || typeof title !== 'string') return '';
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Validates that a slug is lowercase, alphanumeric, and hyphen-separated.
 */
export function validateSlug(slug) {
  return typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/**
 * Generates a unique slug in PostgreSQL for a given Prisma model.
 * Appends -2, -3, etc. if the base slug already exists.
 */
export async function generateUniqueSlug(modelName, title, excludeId = null) {
  const base = generateSlug(title) || `item-${Date.now().toString(36)}`;
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await prisma[modelName].findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter++;
  }
}
