'use client';

import { ConnectionForm } from '@/components/admin/ConnectionForm';
import { GameControls } from '@/components/admin/GameControls';
import { SettingsPanel } from '@/components/admin/SettingsPanel';
import { StatusIndicator } from '@/components/admin/StatusIndicator';
import { TestInput } from '@/components/admin/TestInput';
import { WordleBoard } from '@/components/game/WordleBoard';
import { Timer } from '@/components/game/Timer';
import { RoundInfo } from '@/components/game/RoundInfo';
import { useSocket } from '@/components/providers/SocketProvider';
import { LeaderboardPanel } from '@/components/leaderboard/LeaderboardPanel';

export default function AdminPage() {
  const { gameState } = useSocket();

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">
          Admin Panel
          <span className="text-sm font-normal text-neutral-500 ml-3">WORDTEKA</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Controls */}
          <div className="space-y-4">
            <ConnectionForm />
            <GameControls />
            <SettingsPanel />
          </div>

          {/* Middle column: Game preview */}
          <div className="space-y-4">
            <div className="bg-neutral-800 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-3">Game Preview</h3>
              <div className="flex items-center justify-between mb-3">
                <RoundInfo />
                <Timer />
              </div>
              {gameState && gameState.phase !== 'idle' ? (
                <WordleBoard />
              ) : (
                <div className="text-center py-8 text-neutral-600">No active round</div>
              )}
              {gameState?.answer && (
                <div className="mt-3 text-center">
                  <span className="text-xs text-neutral-500">Answer: </span>
                  <span className="font-bold text-white">{gameState.answer}</span>
                </div>
              )}
            </div>
            <TestInput />
            <StatusIndicator />
          </div>

          {/* Right column: Leaderboard */}
          <div className="bg-neutral-800 rounded-xl p-4">
            <LeaderboardPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
