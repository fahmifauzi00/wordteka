'use client';

import { useSocket } from '@/components/providers/SocketProvider';
import { WordleBoard } from '@/components/game/WordleBoard';
import { Timer } from '@/components/game/Timer';
import { WinnerModal } from '@/components/game/WinnerModal';
import { RevealOverlay } from '@/components/game/RevealOverlay';
import { RankToast } from '@/components/game/RankToast';
import { RevealedLetters } from '@/components/game/RevealedLetters';
import { Keyboard } from '@/components/game/Keyboard';

export default function GamePage() {
  const { gameState } = useSocket();
  const isActive = gameState && gameState.phase !== 'idle';

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      {/* Title */}
      <div className="text-center mb-6">
        <h1 className={`text-4xl font-bold tracking-tight${isActive ? ' animate-pulse-glow' : ''}`}>
          <span className="text-green-500">W</span>
          <span className="text-yellow-500">O</span>
          <span className="text-green-500">R</span>
          <span className="text-white">D</span>
          <span className="text-yellow-500">T</span>
          <span className="text-green-500">E</span>
          <span className="text-yellow-500">K</span>
          <span className="text-green-500">A</span>
        </h1>
        {gameState && (
          <p className="text-sm text-neutral-400 mt-1 tracking-wide uppercase">
            {gameState.settings.language === 'en'
              ? 'English'
              : gameState.settings.language === 'ms'
              ? 'Bahasa Melayu'
              : 'English + Bahasa Melayu'}
          </p>
        )}
      </div>

      {/* Timer centered */}
      <div className="mb-4">
        <Timer />
      </div>

      {/* Idle state */}
      {(!gameState || gameState.phase === 'idle') && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🎮</div>
          <div className="text-xl text-neutral-400">Waiting for the game to start...</div>
          <div className="text-sm text-neutral-600 mt-2">Go to /admin to start a round</div>
        </div>
      )}

      {/* Revealed letters at top */}
      <RevealedLetters />

      {/* Separator line */}
      {gameState && gameState.phase !== 'idle' && (
        <div className="w-80 border-t border-neutral-700 my-4" />
      )}

      {/* Board centered */}
      {gameState && gameState.phase !== 'idle' && <WordleBoard />}

      {/* Keyboard */}
      <Keyboard />

      {/* Hint: how to play */}
      {gameState?.phase === 'playing' && (
        <div className="text-center text-sm text-neutral-600 mt-4">
          Type a {gameState.currentWordLength}-letter word in the chat!
        </div>
      )}

      {/* Modals / Overlays */}
      <WinnerModal />
      <RevealOverlay />
      <RankToast />
    </main>
  );
}
