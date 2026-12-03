import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

const getCachedCoreSubjects = unstable_cache(
  async () => {
    return prisma.playlist.findMany({
      where: { status: 'PUBLISHED', category: 'CORE_CS' },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        _count: { select: { videos: true } },
      },
    });
  },
  ['student-core-subjects'],
  { revalidate: 60, tags: ['core-subjects'] }
);

export async function GET() {
  const { error } = await requireAuth();
  if (error) return error;

  const playlists = await getCachedCoreSubjects();

  const groupsMap = new Map();
  for (const p of playlists) {
    let subjectName = 'Core Subjects';
    if (p.slug.includes('-dbms-') || (p.displayOrder >= 100 && p.displayOrder < 200)) {
      subjectName = 'DBMS Playlists';
    } else if (p.slug.includes('-os-') || (p.displayOrder >= 200 && p.displayOrder < 300)) {
      subjectName = 'Operating Systems';
    } else if (p.slug.includes('-oops-') || (p.displayOrder >= 300 && p.displayOrder < 400)) {
      subjectName = 'OOPS Playlists';
    }
    if (!groupsMap.has(subjectName)) {
      groupsMap.set(subjectName, []);
    }
    groupsMap.get(subjectName).push({
      id: p.id,
      title: p.title,
      slug: p.slug,
      educator: p.educator,
      thumbnailUrl: p.thumbnailUrl,
      totalVideos: p._count?.videos || 0,
    });
  }

  const SUBJECT_ORDER = ['DBMS Playlists', 'Operating Systems', 'OOPS Playlists'];
  const subjects = Array.from(groupsMap.entries())
    .sort(([a], [b]) => {
      const ia = SUBJECT_ORDER.indexOf(a);
      const ib = SUBJECT_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    })
    .map(([name, items]) => ({
      name,
      playlists: items,
    }));

  return NextResponse.json({ subjects });
}
