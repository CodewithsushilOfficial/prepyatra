import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

export async function GET(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const category = await prisma.interviewCategory.findUnique({
    where: { id },
    include: {
      questions: { orderBy: { displayOrder: 'asc' } },
    },
  });

  if (!category) {
    return NextResponse.json({ error: 'Technology not found' }, { status: 404 });
  }

  return NextResponse.json({ category });
}

export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  if (body.questionId) {
    const q = await prisma.interviewQuestion.update({
      where: { id: body.questionId },
      data: {
        ...(body.question !== undefined ? { question: body.question } : {}),
        ...(body.answer !== undefined ? { answer: body.answer } : {}),
        ...(body.topic !== undefined ? { topic: body.topic } : {}),
        ...(body.difficulty !== undefined ? { difficulty: body.difficulty } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
    return NextResponse.json({ question: q });
  }

  const category = await prisma.interviewCategory.update({
    where: { id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.groupName !== undefined ? { groupName: body.groupName } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
    },
  });
  return NextResponse.json({ category });
}

export async function POST(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const count = await prisma.interviewQuestion.count({ where: { categoryId: id } });
  const question = await prisma.interviewQuestion.create({
    data: {
      categoryId: id,
      question: body.question,
      answer: body.answer || '',
      topic: body.topic || 'General',
      difficulty: body.difficulty || 'MEDIUM',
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
    await prisma.interviewQuestion.delete({ where: { id: questionId } });
    return NextResponse.json({ deleted: true });
  }

  await prisma.interviewCategory.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
