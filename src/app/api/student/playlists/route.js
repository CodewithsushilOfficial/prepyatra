import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request) {
  const { error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'DSA';

  const playlists = await prisma.playlist.findMany({
    where: { status: 'PUBLISHED', category: type },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      _count: { select: { videos: true } },
    },
  });

  return NextResponse.json({
    playlists: playlists.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      educator: p.educator,
      description: p.description,
      thumbnailUrl: p.thumbnailUrl,
      totalLessons: p._count?.videos || 0,
    })),
  });
}
