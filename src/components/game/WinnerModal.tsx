'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useSocket } from '@/components/providers/SocketProvider';
import type { LeaderboardEntry } from '@/lib/types';

const RAINBOW = ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#00aaff', '#0044ff', '#aa00ff', '#ff00aa'];

const WINNER_DURATION = 3000; // 3 seconds for winner display
const LEADERBOARD_DURATION = 4000; // 4 seconds for leaderboard display

export function WinnerModal() {
  const { gameState } = useSocket();
  const confettiRef = useRef(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const fireConfetti = useCallback(() => {
    import('canvas-confetti').then(({ default: confetti }) => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { x: 0.5, y: 0.9 },
        colors: RAINBOW,
        startVelocity: 45,
        gravity: 1,
        ticks: 200,
      });

      setTimeout(() => {
        confetti({
          particleCount: 60,
          spread: 80,
          origin: { x: 0.5, y: 0.85 },
          colors: RAINBOW,
          startVelocity: 35,
          gravity: 1,
          ticks: 200,
        });
      }, 400);
    });
  }, []);

  // Fetch leaderboard when celebration starts
  useEffect(() => {
    if (gameState?.phase === 'celebration') {
      fetch('/api/leaderboard?period=monthly')
        .then(res => res.json())
        .then((data: LeaderboardEntry[]) => setLeaderboard(data.slice(0, 5)))
        .catch(() => setLeaderboard([]));
    }
  }, [gameState?.phase]);

  // Handle phase transitions: winner (3s) → leaderboard (4s)
  useEffect(() => {
    if (gameState?.phase === 'celebration' && !confettiRef.current) {
      confettiRef.current = true;
      setShowLeaderboard(false);
      setTimeout(fireConfetti, 100);

      // After 3 seconds, switch to leaderboard
      const timer = setTimeout(() => {
        setShowLeaderboard(true);
      }, WINNER_DURATION);

      return () => clearTimeout(timer);
    } else if (gameState?.phase !== 'celebration') {
      confettiRef.current = false;
      setShowLeaderboard(false);
    }
  }, [gameState?.phase, fireConfetti]);

  if (!gameState || gameState.phase !== 'celebration' || !gameState.winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fadeIn">
      {!showLeaderboard ? (
        // Winner display (3 seconds)
        <div ref={modalRef} className="bg-neutral-900 border-2 border-green-500 rounded-2xl p-8 text-center max-w-md mx-4 animate-scaleIn">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-green-400 mb-2">Correct!</h2>
          <div className="text-5xl font-bold text-white mb-4 tracking-widest">
            {gameState.answer}
          </div>
          <div className="flex items-center justify-center gap-3 mb-2">
            {gameState.winner.avatar && (
              <img
                src={gameState.winner.avatar}
                alt=""
                className="w-12 h-12 rounded-full border-2 border-green-500"
              />
            )}
            <div>
              <div className="text-xl font-semibold text-white">{gameState.winner.nickname}</div>
              <div className="text-sm text-neutral-400">@{gameState.winner.uniqueId}</div>
            </div>
          </div>
          <div className="text-green-400 font-bold text-lg">+{gameState.winner.points} point{gameState.winner.points !== 1 ? 's' : ''}</div>
        </div>
      ) : (
        // Leaderboard display (4 seconds)
        <div className="bg-neutral-900 border-2 border-yellow-500 rounded-2xl p-6 text-center max-w-md mx-4 w-full animate-scaleIn">
          <div className="text-4xl mb-2">🏆</div>
          <h2 className="text-2xl font-bold text-yellow-400 mb-4">Top 5 Leaderboard</h2>
          {leaderboard.length > 0 ? (
            <div className="space-y-3">
              {leaderboard.map((entry) => (
                <div
                  key={entry.tiktokUniqueId}
                  className={`flex items-center gap-3 py-2.5 px-4 rounded-xl transition-colors ${
                    entry.rank === 1
                      ? 'bg-yellow-500/15 border border-yellow-500/30'
                      : entry.rank === 2
                      ? 'bg-neutral-400/10 border border-neutral-400/20'
                      : entry.rank === 3
                      ? 'bg-amber-600/10 border border-amber-600/20'
                      : 'bg-neutral-800/50'
                  }`}
                >
                  <div className="w-8 text-center font-bold text-2xl flex-shrink-0">
                    {entry.rank <= 3 ? ['', '🥇', '🥈', '🥉'][entry.rank] : `#${entry.rank}`}
                  </div>
                  <div className="flex-shrink-0">
                    {entry.profilePictureUrl ? (
                      <img
                        src={entry.profilePictureUrl}
                        alt=""
                        className="w-10 h-10 rounded-full border-2 border-neutral-600"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-neutral-700 flex items-center justify-center text-sm font-bold text-neutral-400">
                        {entry.nickname?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-sm font-semibold text-white truncate">{entry.nickname}</div>
                    <div className="text-xs text-neutral-500">@{entry.tiktokUniqueId}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-lg font-bold text-green-400">{entry.totalScore}</div>
                    <div className="text-xs text-neutral-500">pts</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-neutral-500 py-4">No scores yet this month</div>
          )}
          <div className="mt-4 text-sm text-neutral-500">Next round starting soon...</div>
        </div>
      )}
    </div>
  );
}
