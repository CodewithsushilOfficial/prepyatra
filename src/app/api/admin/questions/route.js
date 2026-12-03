import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';
import { questionSchema } from '@/lib/validators/content';
import { slugify } from '@/lib/utils';

export async function GET(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const sheetId = searchParams.get('sheetId');
  const difficulty = searchParams.get('difficulty');
  const status = searchParams.get('status');
  const q = searchParams.get('q');

  const where = {};
  if (sheetId) where.sheetId = sheetId;
  if (difficulty) where.difficulty = difficulty;
  if (status) where.status = status;
  if (q) {
    where.title = { contains: q, mode: 'insensitive' };
  }

  const questions = await prisma.question.findMany({
    where,
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    take: 200,
    include: {
      sheet: { select: { id: true, title: true } },
      topic: { select: { id: true, title: true } },
      subtopic: { select: { id: true, title: true } },
    },
  });

  return NextResponse.json({ questions });
}

export async function POST(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = questionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const { examples, solutions, tags, ...data } = parsed.data;
    const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    const question = await prisma.question.create({
      data: {
        ...data,
        slug: uniqueSlug,
        createdBy: user.id,
        examples: examples?.length
          ? {
              create: examples.map((ex, idx) => ({
                input: ex.input,
                output: ex.output,
                explanation: ex.explanation || null,
                displayOrder: idx,
              })),
            }
          : undefined,
        solutions: solutions?.length
          ? {
              create: solutions.map((sol, idx) => ({
                language: sol.language,
                code: sol.code,
                explanation: sol.explanation || null,
                displayOrder: idx,
              })),
            }
          : undefined,
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'CREATE_QUESTION',
        entityType: 'Question',
        entityId: question.id,
        details: { title: question.title },
      },
    });

    return NextResponse.json({ question }, { status: 201 });
  } catch (err) {
    console.error('Create question error:', err);
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { id, ...rest } = body;
    if (!id) return NextResponse.json({ error: 'Question ID required' }, { status: 400 });

    const question = await prisma.question.update({
      where: { id },
      data: {
        ...rest,
        updatedBy: user.id,
      },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: user.id,
        action: 'UPDATE_QUESTION',
        entityType: 'Question',
        entityId: question.id,
        details: { title: question.title, status: question.status },
      },
    });

    return NextResponse.json({ question });
  } catch (err) {
    console.error('Update question error:', err);
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Question ID required' }, { status: 400 });

  // Soft archive instead of hard delete to preserve student progress
  const question = await prisma.question.update({
    where: { id },
    data: { status: 'ARCHIVED', updatedBy: user.id },
  });

  await prisma.adminActivityLog.create({
    data: {
      adminId: user.id,
      action: 'ARCHIVE_QUESTION',
      entityType: 'Question',
      entityId: id,
    },
  });

  return NextResponse.json({ question });
}
