import { NextResponse } from 'next/server';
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

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const categories = await prisma.interviewCategory.findMany({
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
