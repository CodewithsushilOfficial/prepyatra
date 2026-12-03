import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const role = await prisma.role.findUnique({
    where: { id },
    include: {
      questions: { orderBy: { displayOrder: 'asc' } },
    },
  });

  if (!role) {
    return NextResponse.json({ error: 'Role not found' }, { status: 404 });
  }

  return NextResponse.json({ role });
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  if (body.questionId) {
    const q = await prisma.roleQuestion.update({
      where: { id: body.questionId },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.answer !== undefined ? { answer: body.answer } : {}),
        ...(body.topic !== undefined ? { topic: body.topic } : {}),
        ...(body.difficulty !== undefined ? { difficulty: body.difficulty } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
    return NextResponse.json({ question: q });
  }

  const role = await prisma.role.update({
    where: { id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.category !== undefined ? { category: body.category } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
    },
  });
  return NextResponse.json({ role });
}

export async function POST(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const count = await prisma.roleQuestion.count({ where: { roleId: id } });
  const question = await prisma.roleQuestion.create({
    data: {
      roleId: id,
      title: body.title,
      answer: body.answer || '',
      topic: body.topic || 'General',
      difficulty: body.difficulty || 'Medium',
      displayOrder: count + 1,
      status: body.status || 'PUBLISHED',
    },
  });

  return NextResponse.json({ question }, { status: 201 });
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const questionId = searchParams.get('questionId');

  if (questionId) {
    await prisma.roleQuestion.delete({ where: { id: questionId } });
    return NextResponse.json({ deleted: true });
  }

  await prisma.role.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
