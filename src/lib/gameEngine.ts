import type { Server as SocketIOServer } from 'socket.io';
import type { GameState, GameSettings, GamePhase, TileData, TileStatus, GuessRow, RankInfo } from './types';
import { getRandomWord } from './wordList';
import { upsertPlayer, awardPoints, createRound, endRound, getPlayerRank } from './scoring';

const DEFAULT_SETTINGS: GameSettings = {
  wordLengthMode: 'fixed',
  fixedWordLength: 5,
  randomWordLengths: [4, 5, 6, 7, 8, 9, 10],
  language: 'en',
  timerSeconds: 120,
  pointsPerWin: 1,
  showKeyboard: false,
};

export class GameEngine {
  private phase: GamePhase = 'idle';
  private roundNumber = 0;
  private currentWordLength = 5;
  private currentLanguage = 'en';
  private targetWord = '';
  private allGuesses: GuessRow[] = [];
  private timerRemaining = 0;
  private winner: GameState['winner'] = null;
  private answer: string | null = null;
  private settings: GameSettings = { ...DEFAULT_SETTINGS };
  private roundId: number | null = null;

  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private phaseTimeout: ReturnType<typeof setTimeout> | null = null;
  private io: SocketIOServer;

  constructor(io: SocketIOServer) {
    this.io = io;
  }

  startRound(): void {
    this.clearTimers();

    if (this.settings.wordLengthMode === 'random') {
      console.log(`[Game] Random mode, allowed lengths: ${this.settings.randomWordLengths?.join(',')}`);
    }
    const { word, language } = getRandomWord(this.settings);
    this.targetWord = word;
    this.currentWordLength = word.length;
    this.currentLanguage = language;
    this.roundNumber++;
    this.allGuesses = [];
    this.winner = null;
    this.answer = null;
    this.phase = 'playing';
    this.timerRemaining = this.settings.timerSeconds;

    this.roundId = createRound(word, word.length, language);
    console.log(`[Game] Round ${this.roundNumber} started: ${word} (${language}, ${word.length} letters)`);

    this.startCountdown();
    this.broadcastState();
  }

  stopRound(): void {
    this.clearTimers();
    if (this.roundId && this.phase === 'playing') {
      endRound(this.roundId, null, 0, 'expired');
    }
    this.phase = 'idle';
    this.answer = null;
    this.winner = null;
    this.roundId = null;
    this.broadcastState();
  }

  processComment(uniqueId: string, nickname: string, avatar: string, comment: string): void {
    const trimmed = comment.trim();

    // Check for !myrank command first
    if (trimmed.toLowerCase() === '!myrank') {
      this.handleMyRank(uniqueId, nickname, avatar);
      return;
    }

    // Only process guesses during playing phase
    if (this.phase !== 'playing') return;

    // Normalize: uppercase, strip non-alpha
    const guess = trimmed.toUpperCase().replace(/[^A-Z]/g, '');

    // Must match current word length
    if (guess.length !== this.currentWordLength) return;

    // Evaluate the guess
    const tiles = this.evaluateGuess(guess, this.targetWord);
    const row: GuessRow = {
      tiles,
      guesserName: nickname,
      guesserUniqueId: uniqueId,
      guesserAvatar: avatar,
    };

    this.allGuesses.push(row);
    this.io.emit('game:guess', row);

    // Check if correct
    const isCorrect = tiles.every(t => t.status === 'correct');
    if (isCorrect) {
      this.handleWin(uniqueId, nickname, avatar);
    } else {
      // Just broadcast updated guesses
      this.broadcastState();
    }
  }

  updateSettings(newSettings: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    this.broadcastState();
  }

  getState(): GameState {
    return {
      phase: this.phase,
      roundNumber: this.roundNumber,
      currentWordLength: this.currentWordLength,
      currentLanguage: this.currentLanguage,
      guesses: this.allGuesses.slice(-6),
      timerRemaining: this.timerRemaining,
      winner: this.winner,
      answer: this.answer,
      settings: this.settings,
    };
  }

  private handleWin(uniqueId: string, nickname: string, avatar: string): void {
    this.clearTimers();

    const playerId = upsertPlayer(uniqueId, nickname, avatar);
    awardPoints(playerId, this.roundId!, this.settings.pointsPerWin);
    endRound(this.roundId!, playerId, this.settings.pointsPerWin, 'won');

    this.winner = {
      nickname,
      uniqueId,
      avatar,
      points: this.settings.pointsPerWin,
    };
    this.answer = this.targetWord;
    this.phase = 'celebration';

    console.log(`[Game] Round ${this.roundNumber} won by ${nickname} (@${uniqueId})`);

    this.io.emit('game:winner', {
      nickname,
      uniqueId,
      avatar,
      points: this.settings.pointsPerWin,
      answer: this.targetWord,
    });
    this.broadcastState();

    // Auto-advance after 7 seconds (3s winner display + 4s leaderboard)
    this.phaseTimeout = setTimeout(() => {
      this.startRound();
    }, 7000);
  }

  private handleTimerExpire(): void {
    this.clearTimers();

    if (this.roundId) {
      endRound(this.roundId, null, 0, 'expired');
    }

    this.answer = this.targetWord;
    this.phase = 'reveal';
    this.winner = null;

    console.log(`[Game] Round ${this.roundNumber} expired. Answer: ${this.targetWord}`);
    this.broadcastState();

    // Auto-advance after 5 seconds
    this.phaseTimeout = setTimeout(() => {
      this.startRound();
    }, 5000);
  }

  private handleMyRank(uniqueId: string, nickname: string, avatar: string): void {
    // Ensure player exists in DB
    upsertPlayer(uniqueId, nickname, avatar);

    const rankInfo: RankInfo | null = getPlayerRank(uniqueId);
    if (rankInfo) {
      this.io.emit('game:rank', rankInfo);
    } else {
      this.io.emit('game:rank', {
        nickname,
        uniqueId,
        avatar,
        rank: 0,
        score: 0,
      });
    }
  }

  private evaluateGuess(guess: string, target: string): TileData[] {
    const result: TileData[] = guess.split('').map(letter => ({
      letter,
      status: 'absent' as TileStatus,
    }));
    const targetChars = target.split('');
    const remaining: Record<string, number> = {};

    // Pass 1: exact matches
    for (let i = 0; i < guess.length; i++) {
      if (guess[i] === target[i]) {
        result[i].status = 'correct';
        targetChars[i] = '';
      }
    }

    // Build frequency map of remaining target letters
    for (const ch of targetChars) {
      if (ch) remaining[ch] = (remaining[ch] || 0) + 1;
    }

    // Pass 2: present but wrong position
    for (let i = 0; i < guess.length; i++) {
      if (result[i].status === 'correct') continue;
      if (remaining[guess[i]] && remaining[guess[i]] > 0) {
        result[i].status = 'present';
        remaining[guess[i]]--;
      }
    }

    return result;
  }

  private startCountdown(): void {
    this.timerInterval = setInterval(() => {
      this.timerRemaining--;
      this.io.emit('game:tick', { remaining: this.timerRemaining });
      if (this.timerRemaining <= 0) {
        this.handleTimerExpire();
      }
    }, 1000);
  }

  private clearTimers(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.phaseTimeout) {
      clearTimeout(this.phaseTimeout);
      this.phaseTimeout = null;
    }
  }

  private broadcastState(): void {
    this.io.emit('game:state', this.getState());
  }
}
