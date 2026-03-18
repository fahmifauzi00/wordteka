'use client';

import type { TileData } from '@/lib/types';

const statusColors: Record<string, string> = {
  correct: 'bg-green-500 border-green-500 text-white',
  present: 'bg-yellow-500 border-yellow-500 text-white',
  absent: 'bg-neutral-700 border-neutral-700 text-white',
  empty: 'bg-transparent border-neutral-600 text-white',
};

export function WordleTile({ tile, index, animate }: { tile: TileData; index: number; animate?: boolean }) {
  const colorClass = statusColors[tile.status] || statusColors.empty;
  const animDelay = animate ? `${index * 100}ms` : '0ms';

  return (
    <div
      className={`
        w-14 h-14 flex items-center justify-center
        text-2xl font-bold uppercase border-2 rounded-md
        transition-all duration-300
        ${colorClass}
        ${animate ? 'animate-flip' : ''}
      `}
      style={{ animationDelay: animDelay }}
    >
      {tile.letter}
    </div>
  );
}
