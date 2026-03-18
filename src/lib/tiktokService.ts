import { WebcastPushConnection } from 'tiktok-live-connector';
import type { Server as SocketIOServer } from 'socket.io';
import type { GameEngine } from './gameEngine';

const INITIAL_RETRY_DELAY = 2000;
const MAX_RETRY_DELAY = 30000;
const MAX_RETRIES = Infinity;

export class TikTokService {
  private connection: WebcastPushConnection | null = null;
  private gameEngine: GameEngine;
  private io: SocketIOServer;
  private currentUsername: string | null = null;
  private retryTimeout: ReturnType<typeof setTimeout> | null = null;
  private retryCount = 0;
  private intentionalDisconnect = false;

  constructor(gameEngine: GameEngine, io: SocketIOServer) {
    this.gameEngine = gameEngine;
    this.io = io;
  }

  async connect(username: string): Promise<void> {
    if (this.connection) {
      await this.disconnect();
    }

    this.currentUsername = username;
    this.retryCount = 0;
    this.intentionalDisconnect = false;
    await this.attemptConnect();
  }

  private async attemptConnect(): Promise<void> {
    const username = this.currentUsername;
    if (!username || this.intentionalDisconnect) return;

    this.connection = new WebcastPushConnection(username, {
      processInitialData: false,
      fetchRoomInfoOnConnect: true,
    });

    try {
      const state = await this.connection.connect();
      console.log(`[TikTok] Connected to @${username} (Room: ${state.roomId})`);
      this.retryCount = 0;
      this.io.emit('tiktok:connected', { username });

      this.connection.on('chat', (data: any) => {
        const uniqueId = data.uniqueId || data.user?.uniqueId || '';
        const nickname = data.nickname || data.user?.nickname || uniqueId;
        const avatar = data.profilePictureUrl || data.user?.profilePictureUrl || '';
        const comment = data.comment || '';

        // Forward to game engine (handles !myrank and guesses)
        this.gameEngine.processComment(uniqueId, nickname, avatar, comment);

        // Emit raw comment for admin feed
        this.io.emit('tiktok:comment', { uniqueId, nickname, comment });
      });

      this.connection.on('roomUser', (data: any) => {
        this.io.emit('tiktok:viewers', { count: data.viewerCount || 0 });
      });

      this.connection.on('disconnected', () => {
        console.log(`[TikTok] Disconnected from @${username}`);
        this.connection = null;
        this.io.emit('tiktok:disconnected');
        this.scheduleReconnect();
      });

      this.connection.on('error', (err: any) => {
        console.error(`[TikTok] Error:`, err);
        this.io.emit('tiktok:error', { message: String(err?.message || err) });
      });
    } catch (err: any) {
      console.error(`[TikTok] Failed to connect to @${username}:`, err);
      this.connection = null;

      // If this is the first attempt (user-initiated), throw so the API route returns an error
      if (this.retryCount === 0) {
        this.scheduleReconnect();
        throw new Error(`Failed to connect to @${username}: ${err?.message || err}`);
      }

      // Otherwise schedule a retry silently
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.intentionalDisconnect || !this.currentUsername) return;

    this.retryCount++;
    const delay = Math.min(INITIAL_RETRY_DELAY * Math.pow(2, this.retryCount - 1), MAX_RETRY_DELAY);

    console.log(`[TikTok] Reconnecting in ${delay / 1000}s (attempt ${this.retryCount})...`);
    this.io.emit('tiktok:reconnecting', { attempt: this.retryCount, delay });

    this.retryTimeout = setTimeout(async () => {
      this.retryTimeout = null;
      try {
        await this.attemptConnect();
      } catch {
        // Error already handled inside attemptConnect
      }
    }, delay);
  }

  async disconnect(): Promise<void> {
    this.intentionalDisconnect = true;

    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
      this.retryTimeout = null;
    }

    if (this.connection) {
      try {
        this.connection.disconnect();
      } catch {
        // ignore disconnect errors
      }
      this.connection = null;
    }

    this.currentUsername = null;
    this.retryCount = 0;
    this.io.emit('tiktok:disconnected');
  }

  isConnected(): boolean {
    return this.connection !== null;
  }

  getUsername(): string | null {
    return this.currentUsername;
  }
}
