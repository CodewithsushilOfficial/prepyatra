import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

const GROUP_ORDER = [
  'Core Subjects',
  'Web Development',
  'Programming Languages',
  'Mobile Development',
  'DevOps',
  'Databases',
];

const getCachedCategories = unstable_cache(
  async () => {
    return prisma.interviewCategory.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: {
          select: {
            questions: { where: { status: 'PUBLISHED' } },
          },
        },
      },
    });
  },
  ['student-most-asked-questions'],
  { revalidate: 60, tags: ['most-asked-questions'] }
);

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const categories = await getCachedCategories();

  const groupsMap = new Map();
  for (const c of categories) {
    const grp = c.groupName || 'Core Subjects';
    if (!groupsMap.has(grp)) groupsMap.set(grp, []);
    groupsMap.get(grp).push({
      id: c.id,
      name: c.name,
      slug: c.slug,
      groupName: grp,
      description: c.description,
      totalQuestions: c._count?.questions || 0,
    });
  }

  const groups = Array.from(groupsMap.entries())
    .sort(([a], [b]) => {
      const ia = GROUP_ORDER.indexOf(a);
      const ib = GROUP_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    })
    .map(([name, items]) => ({ name, technologies: items }));

  return NextResponse.json({ groups });
}
