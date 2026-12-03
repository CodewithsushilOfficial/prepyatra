import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const rl = checkRateLimit(request, { limit: 30, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { service: 'prepyatra-api', status: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }
  const start = performance.now();
  try {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('DB timeout')), 5000)
    );
    await Promise.race([prisma.$queryRaw`SELECT 1`, timeout]);

    const latencyMs = Math.round(performance.now() - start);
    return NextResponse.json(
      {
        service: 'prepyatra-api',
        status: 'ok',
        db: 'connected',
        latencyMs,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch {
    const latencyMs = Math.round(performance.now() - start);
    return NextResponse.json(
      {
        service: 'prepyatra-api',
        status: 'unhealthy',
        db: 'disconnected',
        latencyMs,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
