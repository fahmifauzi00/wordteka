'use client';

import { useSocket } from '@/components/providers/SocketProvider';

const rankEmoji = (rank: number) => {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return '🏅';
};

export function RankToast() {
  const { rankToast } = useSocket();
  if (!rankToast) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fadeIn pointer-events-none">
      <div className="bg-neutral-900 border-2 border-yellow-500 rounded-2xl p-6 text-center max-w-sm mx-4 animate-scaleIn pointer-events-auto">
        <div className="text-5xl mb-3">{rankToast.rank > 0 ? rankEmoji(rankToast.rank) : '👋'}</div>

        <div className="flex items-center justify-center gap-3 mb-4">
          {rankToast.avatar ? (
            <img src={rankToast.avatar} alt="" className="w-14 h-14 rounded-full border-2 border-yellow-500" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-neutral-700 flex items-center justify-center text-2xl text-neutral-400 border-2 border-yellow-500">
              {rankToast.nickname?.[0] || '?'}
            </div>
          )}
          <div className="text-left">
            <div className="text-lg font-bold text-white">{rankToast.nickname}</div>
            <div className="text-sm text-neutral-400">@{rankToast.uniqueId}</div>
          </div>
        </div>

        {rankToast.rank > 0 ? (
          <div className="flex items-center justify-center gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400">#{rankToast.rank}</div>
              <div className="text-xs text-neutral-500 mt-1">Rank</div>
            </div>
            <div className="w-px h-10 bg-neutral-700" />
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">{rankToast.score}</div>
              <div className="text-xs text-neutral-500 mt-1">Points</div>
            </div>
          </div>
        ) : (
          <div className="text-neutral-500">No score yet — start guessing!</div>
        )}
      </div>
    </div>
  );
}
