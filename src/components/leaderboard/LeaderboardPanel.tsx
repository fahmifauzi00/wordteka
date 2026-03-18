'use client';

import { useState, useEffect, useCallback } from 'react';
import type { LeaderboardEntry as LBEntry, LeaderboardPeriod } from '@/lib/types';
import { PeriodTabs } from './PeriodTabs';
import { LeaderboardEntry } from './LeaderboardEntry';

export function LeaderboardPanel({ compact = false }: { compact?: boolean }) {
  const [period, setPeriod] = useState<LeaderboardPeriod>('monthly');
  const [entries, setEntries] = useState<LBEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?period=${period}`);
      const data = await res.json();
      setEntries(data);
    } catch {
      console.error('Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, [fetchLeaderboard]);

  const displayEntries = compact ? entries.slice(0, 5) : entries;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">Leaderboard</h3>
        <PeriodTabs active={period} onChange={setPeriod} />
      </div>
      <div className="flex flex-col">
        {loading && entries.length === 0 ? (
          <div className="text-center text-neutral-500 py-4">Loading...</div>
        ) : displayEntries.length === 0 ? (
          <div className="text-center text-neutral-500 py-4">No scores yet</div>
        ) : (
          displayEntries.map(entry => (
            <LeaderboardEntry key={entry.tiktokUniqueId} entry={entry} />
          ))
        )}
      </div>
    </div>
  );
}
