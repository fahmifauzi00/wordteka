'use client';

import { useState } from 'react';

export function TestInput() {
  const [username, setUsername] = useState('TestViewer');
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    if (!comment.trim()) return;
    await fetch('/api/game/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, comment: comment.trim() }),
    });
    setComment('');
  };

  return (
    <div className="bg-neutral-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-3">
        Test Input <span className="text-xs font-normal text-neutral-600">(simulate TikTok comment)</span>
      </h3>
      <div className="space-y-2">
        <input
          type="text"
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Username"
          className="w-full px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-white text-sm focus:border-green-500 focus:outline-none"
        />
        <div className="flex gap-2">
          <input
            type="text"
            value={comment}
            onChange={e => setComment(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder="Type a guess or !myrank"
            className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white text-sm focus:border-green-500 focus:outline-none"
          />
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
