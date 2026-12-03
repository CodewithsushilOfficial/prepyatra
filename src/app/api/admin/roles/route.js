import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await request.json();
  const name = (body.name || '').trim();
  if (!name) {
    return NextResponse.json({ error: 'Role name is required' }, { status: 400 });
  }

  const slug =
    (body.slug || '').trim() ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  const role = await prisma.role.create({
    data: {
      name,
      slug,
      category: body.category || 'Development',
      description: body.description || '',
      status: body.status || 'PUBLISHED',
    },
  });

  return NextResponse.json({ role }, { status: 201 });
}
