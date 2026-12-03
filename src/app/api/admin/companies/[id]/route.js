import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          question: {
            select: {
              id: true,
              title: true,
              slug: true,
              difficulty: true,
              status: true,
              leetcodeUrl: true,
              gfgUrl: true,
              youtubeUrl: true,
              displayOrder: true,
              topic: { select: { id: true, title: true } },
            },
          },
        },
        orderBy: { question: { displayOrder: 'asc' } },
      },
    },
  });

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  return NextResponse.json({
    company: {
      id: company.id,
      name: company.name,
      slug: company.slug,
      logoUrl: company.logoUrl,
      description: company.description,
      category: company.category,
      website: company.website,
      status: company.status,
    },
    questions: company.questions.map((m) => m.question),
  });
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id: companyId } = await params;
  const { searchParams } = new URL(request.url);
  const questionId = searchParams.get('questionId');

  if (!questionId) {
    return NextResponse.json({ error: 'questionId is required' }, { status: 400 });
  }

  await prisma.questionCompanyMap.delete({
    where: { questionId_companyId: { questionId, companyId } },
  });

  return NextResponse.json({ success: true });
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await request.json();
    const updated = await prisma.company.update({
      where: { id },
      data: {
        ...(body.name ? { name: body.name } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.logoUrl !== undefined ? { logoUrl: body.logoUrl || null } : {}),
        ...(body.category !== undefined ? { category: body.category || null } : {}),
        ...(body.website !== undefined ? { website: body.website || null } : {}),
        ...(body.status ? { status: body.status } : {}),
      },
    });
    return NextResponse.json({ company: updated });
  } catch (err) {
    console.error('Update company error:', err);
    return NextResponse.json({ error: 'Failed to update company' }, { status: 500 });
  }
}
