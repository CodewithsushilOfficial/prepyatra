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

    const rawPage = Number(searchParams.get('page') || 1);
    const rawLimit = Number(searchParams.get('limit') || 20);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1 && rawLimit <= 100
        ? Math.floor(rawLimit)
        : 20;
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const { ranked } = await getRankedLeaderboard(period);

    const filtered = search
      ? ranked.filter(
          (s) =>
            s.name.toLowerCase().includes(search) ||
            (s.college && s.college.toLowerCase().includes(search))
        )
      : ranked;

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const items = filtered.slice(startIdx, startIdx + limit);

    return NextResponse.json({
      period,
      items,
      page: safePage,
      limit,
      total,
      totalPages,
      currentUserId: auth.user.id,
    });
  } catch (error) {
    console.error('[GET /api/student/leaderboard/all]', error);
    return NextResponse.json(
      { error: 'Failed to load full rankings' },
      { status: 500 }
    );
  }
}
