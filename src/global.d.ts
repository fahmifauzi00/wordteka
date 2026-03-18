import type { GameEngine } from './lib/gameEngine';
import type { TikTokService } from './lib/tiktokService';
import type { Server as SocketIOServer } from 'socket.io';

declare global {
  var __gameEngine: GameEngine;
  var __tiktokService: TikTokService;
  var __io: SocketIOServer;
}

export {};
