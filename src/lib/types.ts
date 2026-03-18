export type GamePhase = 'idle' | 'playing' | 'celebration' | 'reveal';
export type Language = 'en' | 'ms' | 'mix';
export type WordLengthMode = 'fixed' | 'random';
export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly';
export type TileStatus = 'correct' | 'present' | 'absent' | 'empty';

export interface TileData {
  letter: string;
  status: TileStatus;
}

export interface GuessRow {
  tiles: TileData[];
  guesserName: string;
  guesserUniqueId: string;
  guesserAvatar: string;
}

export interface GameSettings {
  wordLengthMode: WordLengthMode;
  fixedWordLength: number; // 4-10
  randomWordLengths: number[]; // e.g. [4,5,6] — which lengths to include in random mode
  language: Language;
  timerSeconds: number; // default 120
  pointsPerWin: number; // default 1
  showKeyboard: boolean; // default false
}

export interface Winner {
  nickname: string;
  uniqueId: string;
  avatar: string;
  points: number;
}

export interface GameState {
  phase: GamePhase;
  roundNumber: number;
  currentWordLength: number;
  currentLanguage: string;
  guesses: GuessRow[];
  timerRemaining: number;
  winner: Winner | null;
  answer: string | null;
  settings: GameSettings;
}

export interface TikTokConnectionStatus {
  connected: boolean;
  username: string | null;
  viewerCount: number;
  error: string | null;
  reconnecting: boolean;
  reconnectAttempt: number;
}

export interface LeaderboardEntry {
  rank: number;
  tiktokUniqueId: string;
  nickname: string;
  profilePictureUrl: string;
  totalScore: number;
}

export interface RankInfo {
  nickname: string;
  uniqueId: string;
  avatar: string;
  rank: number;
  score: number;
}
