import { createServer } from 'node:http';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { getDb } from './src/lib/db';
import { GameEngine } from './src/lib/gameEngine';
import { TikTokService } from './src/lib/tiktokService';
import { loadWordLists } from './src/lib/wordList';

declare global {
  var __gameEngine: GameEngine;
  var __tiktokService: TikTokService;
  var __io: SocketIOServer;
}

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' },
  });

  // Initialize database and word lists
  getDb();
  loadWordLists();

  const gameEngine = new GameEngine(io);
  const tiktokService = new TikTokService(gameEngine, io);

  // Store on globalThis for API routes
  globalThis.__gameEngine = gameEngine;
  globalThis.__tiktokService = tiktokService;
  globalThis.__io = io;

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);
    socket.emit('game:state', gameEngine.getState());
    socket.emit('tiktok:status', {
      connected: tiktokService.isConnected(),
      username: tiktokService.getUsername(),
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> Game:        http://${hostname}:${port}`);
    console.log(`> Admin:       http://${hostname}:${port}/admin`);
    console.log(`> Leaderboard: http://${hostname}:${port}/leaderboard`);
  });
});
