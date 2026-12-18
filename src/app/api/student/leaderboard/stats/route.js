import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/permissions';
import { getRankedLeaderboard, normalizePeriod } from '@/lib/leaderboard';

export async function GET(request) {
  try {
    const auth = await requireAuth(request).catch(() => ({ error: true }));
    if (auth?.error || !auth?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const periodParam = searchParams.get('period') || 'all';
    const period = normalizePeriod(periodParam);
    if (!period) {
      return NextResponse.json(
        { error: 'Invalid period. Use week, month, or all.' },
        { status: 400 }
      );
    }

    const { stats } = await getRankedLeaderboard(period);

    return NextResponse.json({
      period,
      stats,
    });
  } catch (error) {
    console.error('[GET /api/student/leaderboard/stats]', error);
    return NextResponse.json(
      { error: 'Failed to load leaderboard stats' },
      { status: 500 }
    );
  }
}
