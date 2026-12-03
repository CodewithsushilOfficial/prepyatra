import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  const playlist = await prisma.playlist.findUnique({
    where: { id },
    include: {
      videos: {
        orderBy: { displayOrder: 'asc' },
      },
    },
  });

  if (!playlist) {
    return NextResponse.json({ error: 'Playlist not found' }, { status: 404 });
  }

  return NextResponse.json({ playlist, videos: playlist.videos || [] });
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await request.json();

    if (body.videoId) {
      const updatedVideo = await prisma.playlistVideo.update({
        where: { id: body.videoId },
        data: {
          ...(body.title ? { title: body.title } : {}),
          ...(body.videoUrl ? { videoUrl: body.videoUrl } : {}),
          ...(body.duration !== undefined ? { duration: body.duration || null } : {}),
          ...(body.displayOrder !== undefined ? { displayOrder: Number(body.displayOrder) || 0 } : {}),
        },
      });
      return NextResponse.json({ video: updatedVideo });
    }

    const updated = await prisma.playlist.update({
      where: { id },
      data: {
        ...(body.title ? { title: body.title } : {}),
        ...(body.educator !== undefined ? { educator: body.educator || null } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.thumbnailUrl !== undefined ? { thumbnailUrl: body.thumbnailUrl || null } : {}),
        ...(body.status ? { status: body.status } : {}),
      },
    });
    return NextResponse.json({ playlist: updated });
  } catch (err) {
    console.error('Update playlist error:', err);
    return NextResponse.json({ error: 'Failed to update playlist' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get('videoId');

  if (!videoId) {
    return NextResponse.json({ error: 'videoId is required' }, { status: 400 });
  }

  await prisma.playlistVideo.delete({ where: { id: videoId } });
  return NextResponse.json({ success: true });
}
