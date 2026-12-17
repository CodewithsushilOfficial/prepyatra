import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const start = performance.now();
  try {
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error('DB timeout'), { code: 'P1001' })), 5000)
    );
    await Promise.race([prisma.$queryRaw`SELECT 1`, timeout]);

    return NextResponse.json(
      {
        status: 'healthy',
        database: 'connected',
        latencyMs: Math.round(performance.now() - start),
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        status: 'unavailable',
        database: 'disconnected',
        errorCode: err?.code || 'P1001',
        latencyMs: Math.round(performance.now() - start),
      },
      { status: 503 }
    );
  }
}
