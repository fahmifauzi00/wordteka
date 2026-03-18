'use client';

import { useSocket } from '@/components/providers/SocketProvider';

export function RevealedLetters() {
  const { gameState } = useSocket();
  if (!gameState || gameState.phase === 'idle') return null;

  const { guesses, currentWordLength } = gameState;

  // Build revealed letters from all guesses - any green tile fills that position
  const revealed: (string | null)[] = Array.from({ length: currentWordLength }, () => null);
  for (const guess of guesses) {
    for (let i = 0; i < guess.tiles.length; i++) {
      if (guess.tiles[i].status === 'correct') {
        revealed[i] = guess.tiles[i].letter;
      }
    }
  }

  return (
    <div className="flex gap-1.5 mb-4">
      {revealed.map((letter, i) => (
        <div
          key={i}
          className={`
            w-14 h-14 flex items-center justify-center
            text-2xl font-bold uppercase border-2 rounded-md
            transition-all duration-300
            ${letter
              ? 'bg-green-500 border-green-500 text-white animate-flip'
              : 'bg-transparent border-neutral-600 text-neutral-600'
            }
          `}
          style={letter ? { animationDelay: `${i * 50}ms` } : undefined}
        >
          {letter || ''}
        </div>
      ))}
    </div>
  );
}
