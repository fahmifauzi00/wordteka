'use client';

import { useState } from 'react';
import { useSocket } from '@/components/providers/SocketProvider';

export function ConnectionForm() {
  const { tiktokStatus } = useSocket();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tiktok/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim() }),
      });
      const data = await res.json();
      if (!data.success) setError(data.error || 'Failed to connect');
    } catch (err: any) {
      setError(err.message || 'Connection failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    try {
      await fetch('/api/tiktok/disconnect', { method: 'POST' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-neutral-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-3">TikTok Connection</h3>

      <div className="flex items-center gap-2 mb-3">
        <div className={`w-3 h-3 rounded-full ${tiktokStatus.connected ? 'bg-green-500' : tiktokStatus.reconnecting ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'}`} />
        <span className="text-sm text-white">
          {tiktokStatus.connected
            ? `Connected to @${tiktokStatus.username}`
            : tiktokStatus.reconnecting
              ? `Reconnecting to @${tiktokStatus.username} (attempt ${tiktokStatus.reconnectAttempt})...`
              : 'Disconnected'}
        </span>
        {tiktokStatus.connected && tiktokStatus.viewerCount > 0 && (
          <span className="text-xs text-neutral-400 ml-auto">{tiktokStatus.viewerCount} viewers</span>
        )}
      </div>

      {!tiktokStatus.connected && !tiktokStatus.reconnecting ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleConnect()}
            placeholder="TikTok username"
            className="flex-1 px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-700 text-white text-sm focus:border-green-500 focus:outline-none"
          />
          <button
            onClick={handleConnect}
            disabled={loading || !username.trim()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-neutral-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Connecting...' : 'Connect'}
          </button>
        </div>
      ) : (
        <button
          onClick={handleDisconnect}
          disabled={loading}
          className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-neutral-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Disconnect
        </button>
      )}

      {error && <div className="mt-2 text-sm text-red-400">{error}</div>}
      {tiktokStatus.error && <div className="mt-2 text-sm text-red-400">{tiktokStatus.error}</div>}
    </div>
  );
}
