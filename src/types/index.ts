export interface Coordinate {
  x: number; // 0 to 19
  y: number; // 0 to 19
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface PlayerProfile {
  id: string;
  nickname: string;
  createdAt: string; // ISO 8601 Timestamp
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  speedLevel: number;
  timestamp: string; // ISO 8601 Timestamp
  isCheat?: boolean; // Toggled if developer cheats were used during the game
}

export interface GameSettings {
  theme: 'light' | 'dark' | 'system';
  soundMuted: boolean;
  soundVolume: number; // 0.0 to 1.0
  notificationsMuted: boolean;
  controlType: 'keyboard' | 'swipe';
  swipeSensitivity: number; // 1 to 5
  developerModeEnabled: boolean;
  cheats: {
    isInvincible: boolean;
    speedOverride: number | null; // null means use default speed progression
    instantScoreBoost: number; // flat addition
  };
}

export interface ActiveGameState {
  boardSize: {
    width: number;
    height: number;
  };
  snake: Coordinate[];
  direction: Direction;
  directionQueue: Direction[];
  food: Coordinate;
  score: number;
  speed: number;
  isPaused: boolean;
  isInvincible: boolean;
  isCheat: boolean;
  lastUpdated: string; // ISO 8601 Timestamp
}

// Context types for State Stores

export interface UserSessionState {
  nickname: string | null;
  role: 'guest' | 'player' | 'developer';
  isAuthenticated: boolean;
  createdAt: string | null;
}

export interface UserSessionContextType {
  state: UserSessionState;
  setNickname: (nickname: string) => void;
  elevateToDeveloper: () => boolean;
  clearSession: () => void;
}

export interface SettingsContextType {
  settings: GameSettings;
  updateSetting: <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => void;
  updateCheat: <K extends keyof GameSettings['cheats']>(key: K, value: GameSettings['cheats'][K]) => void;
  resetSettings: () => void;
}

export interface LeaderboardState {
  entries: LeaderboardEntry[];
  isLoading: boolean;
  error: string | null;
  lastFetched: string | null;
}

export interface LeaderboardContextType {
  state: LeaderboardState;
  fetchLeaderboard: () => Promise<void>;
  submitScore: (playerName: string, score: number, speedLevel: number) => Promise<boolean>;
  clearLeaderboard: () => Promise<void>;
}

export interface GameUIState {
  status: GameStatus;
  score: number;
  highScore: number;
  speedLevel: number;
  isNewHighScore: boolean;
  restoredFromSession: boolean;
}

export interface GameUIContextType {
  uiState: GameUIState;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: (finalScore: number) => void;
  incrementScore: (amount: number) => void;
  setSpeedLevel: (level: number) => void;
  resetUIState: () => void;
}
