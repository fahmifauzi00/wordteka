'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import type { GameState, TikTokConnectionStatus, GuessRow, RankInfo } from '@/lib/types';

interface SocketContextValue {
  socket: Socket | null;
  gameState: GameState | null;
  tiktokStatus: TikTokConnectionStatus;
  rankToast: RankInfo | null;
  comments: Array<{ uniqueId: string; nickname: string; comment: string }>;
}

const defaultTiktokStatus: TikTokConnectionStatus = {
  connected: false,
  username: null,
  viewerCount: 0,
  error: null,
  reconnecting: false,
  reconnectAttempt: 0,
};

const SocketContext = createContext<SocketContextValue>({
  socket: null,
  gameState: null,
  tiktokStatus: defaultTiktokStatus,
  rankToast: null,
  comments: [],
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [tiktokStatus, setTiktokStatus] = useState<TikTokConnectionStatus>(defaultTiktokStatus);
  const [rankToast, setRankToast] = useState<RankInfo | null>(null);
  const [comments, setComments] = useState<Array<{ uniqueId: string; nickname: string; comment: string }>>([]);
  const rankTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const s = io({
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });
    setSocket(s);

    s.on('game:state', (state: GameState) => {
      setGameState(state);
    });

    s.on('game:tick', (data: { remaining: number }) => {
      setGameState(prev => prev ? { ...prev, timerRemaining: data.remaining } : null);
    });

    s.on('game:guess', (guess: GuessRow) => {
      setGameState(prev => {
        if (!prev) return null;
        const newGuesses = [...prev.guesses, guess].slice(-6);
        return { ...prev, guesses: newGuesses };
      });
    });

    s.on('game:rank', (rankInfo: RankInfo) => {
      setRankToast(rankInfo);
      if (rankTimeoutRef.current) clearTimeout(rankTimeoutRef.current);
      rankTimeoutRef.current = setTimeout(() => setRankToast(null), 4000);
    });

    s.on('tiktok:connected', (data: { username: string }) => {
      setTiktokStatus(prev => ({ ...prev, connected: true, username: data.username, error: null, reconnecting: false, reconnectAttempt: 0 }));
    });

    s.on('tiktok:disconnected', () => {
      setTiktokStatus(prev => ({ ...prev, connected: false }));
    });

    s.on('tiktok:reconnecting', (data: { attempt: number; delay: number }) => {
      setTiktokStatus(prev => ({ ...prev, reconnecting: true, reconnectAttempt: data.attempt }));
    });

    s.on('tiktok:viewers', (data: { count: number }) => {
      setTiktokStatus(prev => ({ ...prev, viewerCount: data.count }));
    });

    s.on('tiktok:error', (data: { message: string }) => {
      setTiktokStatus(prev => ({ ...prev, error: data.message }));
    });

    s.on('tiktok:status', (data: { connected: boolean; username: string | null }) => {
      setTiktokStatus(prev => ({ ...prev, connected: data.connected, username: data.username }));
    });

    s.on('tiktok:comment', (data: { uniqueId: string; nickname: string; comment: string }) => {
      setComments(prev => [data, ...prev].slice(0, 50));
    });

    return () => {
      s.disconnect();
      if (rankTimeoutRef.current) clearTimeout(rankTimeoutRef.current);
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, gameState, tiktokStatus, rankToast, comments }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
