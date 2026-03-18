'use client';

import { useSocket } from '@/components/providers/SocketProvider';
import { WordleRow } from './WordleRow';

const VISIBLE_ROWS = 6;

export function WordleBoard() {
  const { gameState } = useSocket();
  if (!gameState) return null;

  const { guesses, currentWordLength } = gameState;

  // Reverse guesses so latest is on top
  const reversed = [...guesses].reverse();
  const rows = [];

  for (let i = 0; i < VISIBLE_ROWS; i++) {
    const guess = reversed[i];
    rows.push(
      <WordleRow
        key={i}
        row={guess}
        wordLength={currentWordLength}
        animate={i === 0 && guesses.length > 0}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {rows}
    </div>
  );
}
