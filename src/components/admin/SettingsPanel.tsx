'use client';

import { useState, useEffect } from 'react';
import { useSocket } from '@/components/providers/SocketProvider';
import type { GameSettings, Language, WordLengthMode } from '@/lib/types';

export function SettingsPanel() {
  const { gameState } = useSocket();
  const [settings, setSettings] = useState<GameSettings>({
    wordLengthMode: 'fixed',
    fixedWordLength: 5,
    randomWordLengths: [4, 5, 6, 7, 8, 9, 10],
    language: 'en',
    timerSeconds: 120,
    pointsPerWin: 1,
    showKeyboard: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (gameState?.settings) {
      setSettings(prev => ({
        ...prev,
        ...gameState.settings,
        randomWordLengths: gameState.settings.randomWordLengths ?? prev.randomWordLengths,
      }));
    }
  }, [gameState?.settings]);

  const save = async (updated: Partial<GameSettings>) => {
    const newSettings = { ...settings, ...updated };
    setSettings(newSettings);
    setSaving(true);
    try {
      await fetch('/api/game/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-neutral-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-3">
        Settings {saving && <span className="text-green-400">(saving...)</span>}
      </h3>

      <div className="space-y-4">
        {/* Language */}
        <div>
          <label className="block text-xs text-neutral-500 mb-1">Language Mode</label>
          <div className="flex gap-1">
            {([['en', 'English'], ['ms', 'Malay'], ['mix', 'Random/Mix']] as [Language, string][]).map(([val, label]) => (
              <button
                key={val}
                onClick={() => save({ language: val })}
                className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  settings.language === val ? 'bg-green-600 text-white' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Word Length Mode */}
        <div>
          <label className="block text-xs text-neutral-500 mb-1">Word Length</label>
          {/* Mode toggle: Fixed vs Random */}
          <div className="flex gap-1 mb-2">
            <button
              onClick={() => save({ wordLengthMode: 'fixed' })}
              className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                settings.wordLengthMode === 'fixed' ? 'bg-green-600 text-white' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
              }`}
            >
              Fixed
            </button>
            <button
              onClick={() => save({ wordLengthMode: 'random' })}
              className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                settings.wordLengthMode === 'random' ? 'bg-green-600 text-white' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
              }`}
            >
              Random
            </button>
          </div>
          {/* Fixed: pick one length */}
          {settings.wordLengthMode === 'fixed' && (
            <div className="flex gap-1 flex-wrap">
              {[4, 5, 6, 7, 8, 9, 10].map(len => (
                <button
                  key={len}
                  onClick={() => save({ fixedWordLength: len })}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    settings.fixedWordLength === len
                      ? 'bg-green-600 text-white'
                      : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          )}
          {/* Random: toggle which lengths to include */}
          {settings.wordLengthMode === 'random' && (
            <div>
              <div className="text-xs text-neutral-500 mb-1">Include lengths:</div>
              <div className="flex gap-1 flex-wrap">
                {[4, 5, 6, 7, 8, 9, 10].map(len => {
                  const included = (settings.randomWordLengths || []).includes(len);
                  const toggleLen = () => {
                    const current = settings.randomWordLengths || [4, 5, 6, 7, 8, 9, 10];
                    let updated: number[];
                    if (included) {
                      updated = current.filter(l => l !== len);
                      if (updated.length === 0) return; // must keep at least one
                    } else {
                      updated = [...current, len].sort((a, b) => a - b);
                    }
                    save({ randomWordLengths: updated });
                  };
                  return (
                    <button
                      key={len}
                      onClick={toggleLen}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                        included
                          ? 'bg-green-600 text-white'
                          : 'bg-neutral-700 text-neutral-500 hover:bg-neutral-600'
                      }`}
                    >
                      {len}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Timer */}
        <div>
          <label className="block text-xs text-neutral-500 mb-1">Timer (seconds)</label>
          <div className="flex gap-1">
            {[60, 90, 120, 180, 300].map(sec => (
              <button
                key={sec}
                onClick={() => save({ timerSeconds: sec })}
                className={`flex-1 px-2 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  settings.timerSeconds === sec ? 'bg-green-600 text-white' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
                }`}
              >
                {sec >= 60 ? `${sec / 60}m` : `${sec}s`}
              </button>
            ))}
          </div>
        </div>

        {/* Points */}
        <div>
          <label className="block text-xs text-neutral-500 mb-1">Points per Win</label>
          <div className="flex gap-1">
            {[1, 2, 3, 5, 10].map(pts => (
              <button
                key={pts}
                onClick={() => save({ pointsPerWin: pts })}
                className={`flex-1 px-2 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  settings.pointsPerWin === pts ? 'bg-green-600 text-white' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
                }`}
              >
                {pts}
              </button>
            ))}
          </div>
        </div>

        {/* Show Keyboard */}
        <div className="flex items-center justify-between">
          <label className="text-xs text-neutral-500">Show Keyboard</label>
          <button
            onClick={() => save({ showKeyboard: !settings.showKeyboard })}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              settings.showKeyboard ? 'bg-green-600' : 'bg-neutral-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                settings.showKeyboard ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
