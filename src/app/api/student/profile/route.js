import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';
import { z } from 'zod';

const profileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  timezone: z.string().min(1).max(60).optional(),
  college: z.string().max(150).optional().nullable(),
  branch: z.string().max(100).optional().nullable(),
  graduationYear: z.coerce.number().int().min(1990).max(2035).optional().nullable(),
  targetRole: z.string().max(100).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  githubUrl: z.string().max(255).optional().nullable(),
  linkedinUrl: z.string().max(255).optional().nullable(),
  leetcodeUrl: z.string().max(255).optional().nullable(),
});

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      timezone: true,
      createdAt: true,
      studentProfile: true,
    },
  });

  return NextResponse.json({ user: fullUser });
}

export async function PATCH(request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid profile data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, timezone, ...profileFields } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (name || timezone) {
        await tx.user.update({
          where: { id: user.id },
          data: {
            ...(name ? { name } : {}),
            ...(timezone ? { timezone } : {}),
          },
        });
      }

      const profile = await tx.studentProfile.upsert({
        where: { userId: user.id },
        update: profileFields,
        create: {
          userId: user.id,
          ...profileFields,
        },
      });

      return profile;
    });

    return NextResponse.json({ profile: updated, message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
