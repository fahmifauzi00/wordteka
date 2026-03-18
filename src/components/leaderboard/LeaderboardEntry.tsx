'use client';

import type { LeaderboardEntry as LBEntry } from '@/lib/types';

const rankBadge: Record<number, string> = {
  1: 'text-yellow-400',
  2: 'text-neutral-300',
  3: 'text-amber-600',
};

export function LeaderboardEntry({ entry }: { entry: LBEntry }) {
  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-neutral-800/50 transition-colors">
      <div className={`w-8 text-center font-bold text-lg ${rankBadge[entry.rank] || 'text-neutral-500'}`}>
        {entry.rank <= 3 ? ['', '🥇', '🥈', '🥉'][entry.rank] : `#${entry.rank}`}
      </div>
      <div className="flex-shrink-0">
        {entry.profilePictureUrl ? (
          <img src={entry.profilePictureUrl} alt="" className="w-8 h-8 rounded-full" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center text-xs text-neutral-400">
            {entry.nickname?.[0] || '?'}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-white truncate">{entry.nickname}</div>
        <div className="text-xs text-neutral-500">@{entry.tiktokUniqueId}</div>
      </div>
      <div className="text-right">
        <div className="text-lg font-bold text-green-400">{entry.totalScore}</div>
        <div className="text-xs text-neutral-500">pts</div>
      </div>
    </div>
  );
}
