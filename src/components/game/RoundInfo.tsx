'use client';

import { useSocket } from '@/components/providers/SocketProvider';

const langLabels: Record<string, string> = {
  en: 'English',
  ms: 'Malay',
};

export function RoundInfo() {
  const { gameState } = useSocket();
  if (!gameState) return null;

  return (
    <div className="flex items-center gap-6 text-neutral-300">
      <div className="text-center">
        <div className="text-xs uppercase tracking-wider text-neutral-500">Round</div>
        <div className="text-2xl font-bold text-white">{gameState.roundNumber || '-'}</div>
      </div>
      <div className="text-center">
        <div className="text-xs uppercase tracking-wider text-neutral-500">Letters</div>
        <div className="text-2xl font-bold text-white">{gameState.currentWordLength}</div>
      </div>
      <div className="text-center">
        <div className="text-xs uppercase tracking-wider text-neutral-500">Language</div>
        <div className="text-lg font-semibold text-white">
          {langLabels[gameState.currentLanguage] || gameState.currentLanguage}
        </div>
      </div>
    </div>
  );
}
