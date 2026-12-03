import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/permissions';

const PROTECTED_SUPER_ADMIN_EMAIL = 'codewithsushil7236@gmail.com';

export async function GET() {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      timezone: true,
      avatarUrl: true,
      createdAt: true,
      studentProfile: {
        select: {
          college: true,
          branch: true,
          graduationYear: true,
          targetRole: true,
          bio: true,
          githubUrl: true,
          linkedinUrl: true,
          leetcodeUrl: true,
        },
      },
      _count: {
        select: {
          questionProgress: true,
          bookmarks: true,
        },
      },
    },
  });

  return NextResponse.json({
    users,
    currentUserRole: admin.role,
    protectedEmail: PROTECTED_SUPER_ADMIN_EMAIL,
  });
}

export async function PATCH(request) {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const { userId, role, status } = body;
    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });
    if (!target) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (target.email.toLowerCase() === PROTECTED_SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { error: 'Permanent Super Admin cannot be edited or demoted.' },
        { status: 403 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(role ? { role } : {}),
        ...(status ? { status } : {}),
      },
      select: { id: true, name: true, email: true, role: true, status: true },
    });

    await prisma.adminActivityLog.create({
      data: {
        adminId: admin.id,
        action: 'UPDATE_USER',
        entityType: 'User',
        entityId: userId,
        details: { role, status },
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error('Update user error:', err);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user: admin, error } = await requireAdmin();
  if (error) return error;

  if (admin.role !== 'SUPER_ADMIN') {
    return NextResponse.json(
      { error: 'Only Super Admin can delete users.' },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
    if (!target) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (target.email.toLowerCase() === PROTECTED_SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { error: 'Permanent Super Admin cannot be deleted.' },
        { status: 403 }
      );
    }
    if (target.id === admin.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account.' },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id: userId } });

    await prisma.adminActivityLog.create({
      data: {
        adminId: admin.id,
        action: 'DELETE_USER',
        entityType: 'User',
        entityId: userId,
        details: { email: target.email, name: target.name },
      },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete user error:', err);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
