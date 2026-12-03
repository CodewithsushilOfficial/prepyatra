import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get('category');

  const sheets = await prisma.sheet.findMany({
    where: {
      status: 'PUBLISHED',
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      category: { select: { name: true, slug: true } },
      _count: {
        select: {
          questions: { where: { status: 'PUBLISHED' } },
          topics: true,
        },
      },
    },
  });

  return NextResponse.json({ sheets });
}
