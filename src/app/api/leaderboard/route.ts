import { NextResponse } from 'next/server';
import { getLeaderboard } from '@/lib/scoring';
import type { LeaderboardPeriod } from '@/lib/types';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const period = (searchParams.get('period') || 'monthly') as LeaderboardPeriod;

  if (!['daily', 'weekly', 'monthly'].includes(period)) {
    return NextResponse.json({ error: 'Invalid period' }, { status: 400 });
  }

  const entries = getLeaderboard(period);
  return NextResponse.json(entries);
}
