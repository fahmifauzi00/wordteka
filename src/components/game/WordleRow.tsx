'use client';

import type { GuessRow, TileData } from '@/lib/types';
import { WordleTile } from './WordleTile';

export function WordleRow({ row, wordLength, animate }: { row?: GuessRow; wordLength: number; animate?: boolean }) {
  const tiles: TileData[] = row?.tiles || Array.from({ length: wordLength }, () => ({ letter: '', status: 'empty' as const }));

  return (
    <div className="relative flex items-center justify-center">
      {/* Name positioned to the left of tiles, not taking up layout space */}
      {row && (
        <div className="absolute right-full mr-3 flex items-center gap-1.5 text-sm text-neutral-400 whitespace-nowrap">
          {row.guesserAvatar && (
            <img src={row.guesserAvatar} alt="" className="w-5 h-5 rounded-full" />
          )}
          <span className="truncate max-w-[100px]">{row.guesserName}</span>
        </div>
      )}
      <div className="flex gap-1.5">
        {tiles.map((tile, i) => (
          <WordleTile key={i} tile={tile} index={i} animate={animate && row !== undefined} />
        ))}
      </div>
    </div>
  );
}
