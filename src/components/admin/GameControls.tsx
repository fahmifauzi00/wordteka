'use client';

import { useState } from 'react';
import { useSocket } from '@/components/providers/SocketProvider';

export function GameControls() {
  const { gameState } = useSocket();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      await fetch('/api/game/start', { method: 'POST' });
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      await fetch('/api/game/stop', { method: 'POST' });
    } finally {
      setLoading(false);
    }
  };

  const isPlaying = gameState?.phase === 'playing';
  const isCelebrating = gameState?.phase === 'celebration' || gameState?.phase === 'reveal';

  return (
    <div className="bg-neutral-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-3">Game Controls</h3>

      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm text-neutral-300">Status:</span>
        <span className={`text-sm font-semibold ${
          isPlaying ? 'text-green-400' :
          isCelebrating ? 'text-yellow-400' :
          'text-neutral-500'
        }`}>
          {gameState?.phase?.toUpperCase() || 'IDLE'}
        </span>
        {gameState && gameState.roundNumber > 0 && (
          <span className="text-xs text-neutral-500 ml-auto">Round {gameState.roundNumber}</span>
        )}
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleStart}
          disabled={loading || isPlaying}
          className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-neutral-700 disabled:text-neutral-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          {gameState?.roundNumber ? 'Next Round' : 'Start Game'}
        </button>
        <button
          onClick={handleStop}
          disabled={loading || gameState?.phase === 'idle'}
          className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-neutral-700 disabled:text-neutral-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Stop
        </button>
      </div>
    </div>
  );
}
