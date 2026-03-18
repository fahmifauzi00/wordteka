'use client';

import { useSocket } from '@/components/providers/SocketProvider';

export function Timer() {
  const { gameState } = useSocket();
  if (!gameState || gameState.phase !== 'playing') return null;

  const minutes = Math.floor(gameState.timerRemaining / 60);
  const seconds = gameState.timerRemaining % 60;
  const isLow = gameState.timerRemaining <= 10;

  return (
    <div className={`text-4xl font-mono font-bold tabular-nums ${isLow ? 'text-red-500 animate-pulse' : 'text-white'}`}>
      {minutes}:{seconds.toString().padStart(2, '0')}
    </div>
  );
}
