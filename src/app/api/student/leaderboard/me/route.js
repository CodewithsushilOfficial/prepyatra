import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/permissions';
import {
  getRankedLeaderboard,
  getStudentRankDetails,
  normalizePeriod,
} from '@/lib/leaderboard';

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

    const { ranked, stats } = await getRankedLeaderboard(period);
    const myDetails = getStudentRankDetails(ranked, auth.user.id);

    if (!myDetails) {
      return NextResponse.json(
        { error: 'Student ranking not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      period,
      totalParticipants: stats.totalParticipants,
      ...myDetails,
    });
  } catch (error) {
    console.error('[GET /api/student/leaderboard/me]', error);
    return NextResponse.json(
      { error: 'Failed to load personal ranking' },
      { status: 500 }
    );
  }
}
