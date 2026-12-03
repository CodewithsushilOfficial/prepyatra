import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

const MODULE_CONFIG = {
  companies: { model: 'company', orderBy: { createdAt: 'desc' }, searchField: 'name' },
  patterns: { model: 'pattern', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  packages: { model: 'packageTier', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  playlists: { model: 'playlist', orderBy: { displayOrder: 'asc' }, searchField: 'title' },
  subjects: { model: 'subject', orderBy: { displayOrder: 'asc' }, searchField: 'name' },
  chapters: { model: 'subjectChapter', orderBy: { displayOrder: 'asc' }, searchField: 'title' },
  roles: { model: 'role', orderBy: { createdAt: 'desc' }, searchField: 'name' },
  'interview-questions': { model: 'interviewQuestion', orderBy: { createdAt: 'desc' }, searchField: 'question' },
  'hr-questions': { model: 'hrQuestion', orderBy: { createdAt: 'desc' }, searchField: 'question' },
  'email-templates': { model: 'emailTemplate', orderBy: { createdAt: 'desc' }, searchField: 'name' },
  notes: { model: 'note', orderBy: { createdAt: 'desc' }, searchField: 'title' },
  'resume-templates': { model: 'resumeTemplate', orderBy: { createdAt: 'desc' }, searchField: 'name' },
  announcements: { model: 'announcement', orderBy: { createdAt: 'desc' }, searchField: 'title' },
  'activity-logs': {
    model: 'adminActivityLog',
    orderBy: { createdAt: 'desc' },
    searchField: 'action',
    include: { admin: { select: { name: true, email: true } } },
  },
  revisions: { model: 'contentRevision', orderBy: { createdAt: 'desc' }, searchField: 'entityType' },
  media: { model: 'mediaAsset', orderBy: { createdAt: 'desc' }, searchField: 'fileName' },
  settings: { model: 'siteSetting', orderBy: { key: 'asc' }, searchField: 'key' },
  'import-history': {
    model: 'importJob',
    orderBy: { createdAt: 'desc' },
    searchField: 'fileName',
    include: { admin: { select: { name: true } } },
  },
};

export async function GET(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { module: mod } = await params;
  const config = MODULE_CONFIG[mod];
  if (!config) {
    return NextResponse.json({ error: `Unknown module: ${mod}` }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';
  const category = searchParams.get('category')?.trim() || '';

  const where = {
    ...(search ? { [config.searchField]: { contains: search, mode: 'insensitive' } } : {}),
    ...(mod === 'playlists' && category ? { category } : {}),
  };

  const items = await prisma[config.model].findMany({
    where,
    orderBy: config.orderBy,
    take: 100,
    ...(config.include ? { include: config.include } : {}),
  });

  return NextResponse.json({ items });
}

export async function POST(request, { params }) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { module: mod } = await params;
  const config = MODULE_CONFIG[mod];
  if (!config) {
    return NextResponse.json({ error: `Unknown module: ${mod}` }, { status: 404 });
  }

  const body = await request.json();

  if (mod === 'settings' && body.key) {
    const item = await prisma.siteSetting.upsert({
      where: { key: body.key },
      update: { value: body.value ?? {} },
      create: { key: body.key, value: body.value ?? {} },
    });
    return NextResponse.json({ item }, { status: 201 });
  }

  const item = await prisma[config.model].create({ data: body });

  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'CREATE',
      entityType: mod,
      entityId: item.id || null,
      details: { created: body },
    },
  });

  return NextResponse.json({ item }, { status: 201 });
}

export async function DELETE(request, { params }) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { module: mod } = await params;
  const config = MODULE_CONFIG[mod];
  if (!config) {
    return NextResponse.json({ error: `Unknown module: ${mod}` }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }

  await prisma[config.model].delete({ where: { id } });

  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'DELETE',
      entityType: mod,
      entityId: id,
    },
  });

  return NextResponse.json({ deleted: true });
}
