import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const name = (body.name || '').trim();
  if (!name) {
    return NextResponse.json({ error: 'Technology name is required' }, { status: 400 });
  }

  const slug =
    (body.slug || '').trim().toLowerCase() ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const category = await prisma.interviewCategory.create({
    data: {
      name,
      slug,
      groupName: body.groupName || 'Core Subjects',
      description: body.description || '',
      status: body.status || 'PUBLISHED',
    },
  });

  return NextResponse.json({ category }, { status: 201 });
}
