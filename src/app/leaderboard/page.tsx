'use client';

import { LeaderboardPanel } from '@/components/leaderboard/LeaderboardPanel';

export default function LeaderboardPage() {
  return (
    <main className="min-h-screen p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">
          Leaderboard
        </h1>
        <LeaderboardPanel />
      </div>
    </main>
  );
}
