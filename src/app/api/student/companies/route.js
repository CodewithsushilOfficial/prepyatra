import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

export async function GET(request) {
  const { error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.trim() || '';
  const category = searchParams.get('category')?.trim() || '';
  const sort = searchParams.get('sort') || 'name-asc';

  const where = {
    status: 'PUBLISHED',
    ...(category ? { category } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { category: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const companies = await prisma.company.findMany({
    where,
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      description: true,
      category: true,
      website: true,
      updatedAt: true,
      _count: {
        select: {
          questions: {
            where: {
              question: { status: 'PUBLISHED' },
            },
          },
        },
      },
    },
  });

  const formatted = companies.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    logoUrl: c.logoUrl,
    description: c.description,
    category: c.category,
    website: c.website,
    updatedAt: c.updatedAt,
    questionCount: c._count?.questions || 0,
  }));

  if (sort === 'name-desc') {
    formatted.sort((a, b) => b.name.localeCompare(a.name));
  } else if (sort === 'most-questions') {
    formatted.sort((a, b) => b.questionCount - a.questionCount || a.name.localeCompare(b.name));
  } else if (sort === 'recent') {
    formatted.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  } else {
    formatted.sort((a, b) => a.name.localeCompare(b.name));
  }

  const totalQuestions = formatted.reduce((sum, c) => sum + c.questionCount, 0);

  return NextResponse.json({
    companies: formatted,
    meta: {
      totalCompanies: formatted.length,
      totalQuestions,
    },
  });
}
