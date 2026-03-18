'use client';

import { useMemo } from 'react';
import { useSocket } from '@/components/providers/SocketProvider';
import type { TileStatus } from '@/lib/types';

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const STATUS_PRIORITY: Record<TileStatus, number> = {
  correct: 3,
  present: 2,
  absent: 1,
  empty: 0,
};

const STATUS_CLASSES: Record<string, string> = {
  correct: 'bg-green-600 text-white border-green-600',
  present: 'bg-yellow-600 text-white border-yellow-600',
  absent: 'bg-neutral-700 text-neutral-400 border-neutral-700',
  unused: 'bg-neutral-600 text-white border-neutral-500',
};

export function Keyboard() {
  const { gameState } = useSocket();

  const letterStatuses = useMemo(() => {
    const statuses: Record<string, TileStatus> = {};
    if (!gameState) return statuses;

    for (const guess of gameState.guesses) {
      for (const tile of guess.tiles) {
        const letter = tile.letter.toUpperCase();
        if (!letter) continue;
        const current = statuses[letter];
        if (!current || STATUS_PRIORITY[tile.status] > STATUS_PRIORITY[current]) {
          statuses[letter] = tile.status;
        }
      }
    }
    return statuses;
  }, [gameState]);

  if (!gameState || gameState.phase === 'idle' || !gameState.settings.showKeyboard) return null;

  return (
    <div className="flex flex-col items-center gap-1.5 mt-4">
      {ROWS.map((row, i) => (
        <div key={i} className="flex gap-1">
          {row.map((key) => {
            const status = letterStatuses[key];
            const cls = status ? STATUS_CLASSES[status] : STATUS_CLASSES.unused;
            return (
              <div
                key={key}
                className={`w-8 h-10 flex items-center justify-center rounded text-xs font-bold border transition-colors ${cls}`}
              >
                {key}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
