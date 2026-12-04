import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { createSession } from '@/lib/auth';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;

  if (!code) {
    return NextResponse.redirect(new URL('/login?error=Google+sign-in+cancelled', appUrl));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = `${appUrl}/api/auth/google/callback`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL('/login?error=Google+OAuth+credentials+missing', appUrl)
    );
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL('/login?error=Google+token+exchange+failed', appUrl));
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const googleUser = await userInfoRes.json();
    if (!googleUser?.email) {
      return NextResponse.redirect(new URL('/login?error=Could+not+read+Google+email', appUrl));
    }

    const normalizedEmail = googleUser.email.toLowerCase().trim();

    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      const randomPassword = crypto.randomBytes(24).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, 12);

      user = await prisma.user.create({
        data: {
          name: googleUser.name || normalizedEmail.split('@')[0],
          email: normalizedEmail,
          passwordHash,
          avatarUrl: googleUser.picture || null,
          role: 'STUDENT',
          status: 'ACTIVE',
          studentProfile: {
            create: {},
          },
        },
      });
    } else if (user.status !== 'ACTIVE') {
      return NextResponse.redirect(new URL('/login?error=Account+is+not+active', appUrl));
    }

    await createSession(user);

    const destination =
      user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
        ? '/admin/dashboard'
        : '/dashboard';

    return NextResponse.redirect(new URL(destination, appUrl));
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    return NextResponse.redirect(new URL('/login?error=Google+sign-in+failed', appUrl));
  }
}
