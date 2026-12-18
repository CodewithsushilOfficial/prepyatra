import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/permissions';

export async function POST(request) {
  const auth = await requireAuth(request);
  if (auth.error) return auth.error;

  const nextReminderAt = Date.now() + 24 * 60 * 60 * 1000;
  const res = NextResponse.json({ success: true, nextReminderAt });
  res.cookies.set('profile_reminder_snooze', String(nextReminderAt), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 24 * 60 * 60,
  });
  return res;
}
