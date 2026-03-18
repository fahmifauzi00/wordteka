'use client';

import { useSocket } from '@/components/providers/SocketProvider';

export function RevealOverlay() {
  const { gameState } = useSocket();

  if (!gameState || gameState.phase !== 'reveal') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fadeIn">
      <div className="bg-neutral-900 border-2 border-red-500/50 rounded-2xl p-8 text-center max-w-md mx-4 animate-scaleIn">
        <div className="text-4xl mb-4">⏰</div>
        <h2 className="text-2xl font-bold text-red-400 mb-2">Time's Up!</h2>
        <div className="text-sm text-neutral-400 mb-3">The answer was:</div>
        <div className="text-5xl font-bold text-white mb-4 tracking-widest">
          {gameState.answer}
        </div>
        <div className="text-neutral-500">No winner this round</div>
        <div className="mt-4 text-sm text-neutral-500">Next round starting soon...</div>
      </div>
    </div>
  );
}
