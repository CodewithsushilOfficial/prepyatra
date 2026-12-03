import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const SUBJECT_PLAYLIST_MATCH = {
  dbms: '-dbms-',
  'operating-systems': '-os-',
  oops: '-oops-',
};

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    const subject = await prisma.subject.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include: {
        chapters: {
          where: { status: 'PUBLISHED' },
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    if (!subject) {
      return NextResponse.json({ error: 'Subject not found' }, { status: 404 });
    }

    const slugPattern = SUBJECT_PLAYLIST_MATCH[slug];
    const playlists = slugPattern
      ? await prisma.playlist.findMany({
          where: {
            category: 'CORE_CS',
            status: 'PUBLISHED',
            slug: { contains: slugPattern, mode: 'insensitive' },
          },
          orderBy: { displayOrder: 'asc' },
          include: {
            _count: { select: { videos: true } },
          },
        })
      : [];

    return NextResponse.json({
      subject: {
        id: subject.id,
        name: subject.name,
        slug: subject.slug,
        description: subject.description,
        icon: subject.icon,
        updatedAt: subject.updatedAt,
        chapters: subject.chapters,
      },
      playlists: playlists.map((p) => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        educator: p.educator,
        description: p.description,
        thumbnailUrl: p.thumbnailUrl,
        totalVideos: p._count.videos,
      })),
    });
  } catch (error) {
    console.error('Error fetching core subject detail:', error);
    return NextResponse.json({ error: 'Failed to load core subject' }, { status: 500 });
  }
}
