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
    const top3 = ranked.slice(0, 3);
    const top10 = ranked.slice(3, 13);
    const top5 = ranked.slice(0, 5);
    const myDetails = getStudentRankDetails(ranked, auth.user.id);

    return NextResponse.json({
      period,
      stats,
      top3,
      top10,
      top5,
      totalParticipants: stats.totalParticipants,
      myRank: myDetails?.myRank || null,
      nextRank: myDetails?.nextRank || null,
      xpToNextRank: myDetails?.xpToNextRank ?? 0,
      progressToNextRank: myDetails?.progressToNextRank ?? 0,
    });
  } catch (error) {
    console.error('[GET /api/student/leaderboard]', error);
    return NextResponse.json(
      { error: 'Failed to load leaderboard' },
      { status: 500 }
    );
  }
}
