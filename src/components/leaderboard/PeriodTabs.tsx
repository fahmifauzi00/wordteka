'use client';

import type { LeaderboardPeriod } from '@/lib/types';

const periods: { value: LeaderboardPeriod; label: string }[] = [
  { value: 'daily', label: 'Today' },
  { value: 'weekly', label: 'This Week' },
  { value: 'monthly', label: 'This Month' },
];

export function PeriodTabs({ active, onChange }: { active: LeaderboardPeriod; onChange: (p: LeaderboardPeriod) => void }) {
  return (
    <div className="flex gap-1 bg-neutral-800 rounded-lg p-1">
      {periods.map(p => (
        <button
          key={p.value}
          onClick={() => onChange(p.value)}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            active === p.value
              ? 'bg-green-600 text-white'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
