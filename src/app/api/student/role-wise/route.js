import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

const CATEGORY_ORDER = ['Development', 'Data & AI', 'DevOps & Cloud', 'Security & QA'];

const getCachedRoles = unstable_cache(
  async () => {
    return prisma.role.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ createdAt: 'asc' }],
      include: {
        _count: {
          select: {
            questions: { where: { status: 'PUBLISHED' } },
          },
        },
      },
    });
  },
  ['student-role-wise'],
  { revalidate: 60, tags: ['role-wise'] }
);

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const roles = await getCachedRoles();

  const groupsMap = new Map();
  for (const r of roles) {
    const cat = r.category || 'Development';
    if (!groupsMap.has(cat)) groupsMap.set(cat, []);
    groupsMap.get(cat).push({
      id: r.id,
      name: r.name,
      slug: r.slug,
      category: cat,
      description: r.description,
      totalQuestions: r._count?.questions || 0,
    });
  }

  const categories = Array.from(groupsMap.entries())
    .sort(([a], [b]) => {
      const ia = CATEGORY_ORDER.indexOf(a);
      const ib = CATEGORY_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    })
    .map(([name, items]) => ({ name, roles: items }));

  return NextResponse.json({ categories });
}
