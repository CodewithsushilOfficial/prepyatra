import prisma from '@/lib/prisma';

/**
 * Generate a clean, SEO-friendly slug from a title.
 */
export function generateSlug(title) {
  if (!title || typeof title !== 'string') return '';
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/c\+\+/gi, 'cpp')
    .replace(/c#/gi, 'csharp')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Normalize a manually entered slug.
 */
export function normalizeSlug(slug) {
  return generateSlug(slug);
}

/**
 * Validate a slug string.
 */
export function validateSlug(slug) {
  if (!slug || typeof slug !== 'string') {
    return { valid: false, error: 'Slug cannot be empty.' };
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { valid: false, error: 'Slug must contain only lowercase letters, numbers, and hyphens.' };
  }
  return { valid: true, error: null };
}

/**
 * Check if a slug is available in a given Prisma model.
 */
export async function isSlugAvailable(slug, modelName, excludeId = null) {
  const model = prisma[modelName];
  if (!model) return false;
  const existing = await model.findFirst({
    where: {
      slug,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
  return !existing;
}

/**
 * Generate a unique slug for a given Prisma model, appending -2, -3, etc. on collision.
 */
export async function generateUniqueSlug(title, modelName, excludeId = null) {
  const base = generateSlug(title) || 'item';
  let candidate = base;
  let counter = 2;

  while (!(await isSlugAvailable(candidate, modelName, excludeId))) {
    candidate = `${base}-${counter}`;
    counter++;
  }

  return candidate;
}
