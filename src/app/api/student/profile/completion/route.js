import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/permissions';

const WEIGHTS = [
  { key: 'name', label: 'Full Name', weight: 15, get: (u) => u.name },
  { key: 'avatarUrl', label: 'Profile Photo', weight: 10, get: (u) => u.avatarUrl },
  { key: 'college', label: 'College / University', weight: 15, get: (u) => u.studentProfile?.college },
  { key: 'branch', label: 'Branch / Specialization', weight: 10, get: (u) => u.studentProfile?.branch },
  { key: 'graduationYear', label: 'Graduation Year', weight: 10, get: (u) => u.studentProfile?.graduationYear },
  { key: 'targetRole', label: 'Target Role', weight: 15, get: (u) => u.studentProfile?.targetRole },
  { key: 'bio', label: 'Short Bio', weight: 10, get: (u) => u.studentProfile?.bio },
  { key: 'githubUrl', label: 'GitHub Profile', weight: 5, get: (u) => u.studentProfile?.githubUrl },
  { key: 'linkedinUrl', label: 'LinkedIn Profile', weight: 5, get: (u) => u.studentProfile?.linkedinUrl },
  { key: 'leetcodeUrl', label: 'LeetCode Profile', weight: 5, get: (u) => u.studentProfile?.leetcodeUrl },
];

export async function GET(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const user = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: {
      id: true,
      name: true,
      avatarUrl: true,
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
    },
  });

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  let pct = 0;
  const missingFields = [];
  for (const f of WEIGHTS) {
    const val = f.get(user);
    const valid = typeof val === 'number' ? val > 0 : typeof val === 'string' && val.trim().length > 0;
    if (valid) pct += f.weight;
    else missingFields.push(f.label);
  }

  const snoozedUntil = request.cookies.get('profile_reminder_snooze')?.value;
  const isSnoozed = snoozedUntil && Number(snoozedUntil) > Date.now();
  const threshold = 75;

  return NextResponse.json({
    success: true,
    name: user.name,
    avatarUrl: user.avatarUrl,
    completionPercentage: pct,
    threshold,
    isComplete: pct >= threshold,
    missingFields,
    showReminder: pct < threshold && !isSnoozed,
  });
}
