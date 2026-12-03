import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request, { params }) {
  const { error } = await requireAuth();
  if (error) return error;

  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');

  const playlist = await prisma.playlist.findFirst({
    where: {
      slug,
      status: 'PUBLISHED',
      ...(category ? { category } : {}),
    },
    include: {
      videos: {
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!playlist) {
    return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
  }

  const sectionMap = new Map();
  for (const v of playlist.videos || []) {
    const secTitle = v.duration || 'Course Videos';
    if (!sectionMap.has(secTitle)) {
      sectionMap.set(secTitle, []);
    }
    sectionMap.get(secTitle).push(v);
  }

  const sections = Array.from(sectionMap.entries()).map(([title, lessons], idx) => ({
    id: `sec-${idx + 1}`,
    title,
    lessons,
  }));

  return NextResponse.json({
    playlist: {
      ...playlist,
      sections,
    },
  });
}
