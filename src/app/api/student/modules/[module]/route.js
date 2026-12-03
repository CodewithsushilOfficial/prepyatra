import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

const PUBLIC_MODELS = {
  companies: { model: 'company', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  patterns: { model: 'pattern', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  packages: { model: 'packageTier', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  playlists: { model: 'playlist', orderBy: { displayOrder: 'asc' }, searchField: 'title' },
  subjects: { model: 'subject', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  roles: { model: 'role', orderBy: { createdAt: 'desc' }, searchField: 'name' },
  'interview-questions': { model: 'interviewQuestion', orderBy: { createdAt: 'desc' }, searchField: 'question' },
  'hr-questions': { model: 'hrQuestion', orderBy: { createdAt: 'desc' }, searchField: 'question' },
  'email-templates': { model: 'emailTemplate', orderBy: { createdAt: 'desc' }, searchField: 'name' },
  notes: { model: 'note', orderBy: { createdAt: 'desc' }, searchField: 'title' },
  'resume-templates': { model: 'resumeTemplate', orderBy: { createdAt: 'desc' }, searchField: 'name' },
};

export async function GET(request, { params }) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const { module: mod } = await params;
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';

  if (mod === 'bookmarks') {
    const items = await prisma.bookmark.findMany({
      where: {
        userId: user.id,
        question: {
          status: 'PUBLISHED',
          ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
        },
      },
      include: {
        question: {
          select: { id: true, title: true, difficulty: true, leetcodeUrl: true, gfgUrl: true, youtubeUrl: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ items: items.map((b) => ({ id: b.id, ...b.question })) });
  }

  if (mod === 'revision') {
    const items = await prisma.studentQuestionProgress.findMany({
      where: {
        userId: user.id,
        status: 'REVISION',
        question: {
          status: 'PUBLISHED',
          ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
        },
      },
      include: {
        question: {
          select: { id: true, title: true, difficulty: true, leetcodeUrl: true, gfgUrl: true, youtubeUrl: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json({ items: items.map((p) => ({ id: p.id, ...p.question })) });
  }

  const config = PUBLIC_MODELS[mod];
  if (!config) {
    return NextResponse.json({ error: `Unknown module: ${mod}` }, { status: 404 });
  }

  const where = {
    status: 'PUBLISHED',
    ...(search ? { [config.searchField]: { contains: search, mode: 'insensitive' } } : {}),
  };

  const items = await prisma[config.model].findMany({
    where,
    orderBy: config.orderBy,
    take: 100,
  });

  return NextResponse.json({ items });
}
