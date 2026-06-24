## State Stores

### `UserSessionStore`
* **Shape (TypeScript interface)**:
  ```typescript
  export interface UserSessionState {
    nickname: string | null;
    isAuthenticated: boolean;
    createdAt: string | null;
  }

  export interface UserSessionContextType {
    state: UserSessionState;
    setNickname: (nickname: string) => void;
    clearSession: () => void;
  }
  ```
* **Purpose**: Manages the current player's profile session, ensuring a nickname is set before gameplay to associate with high scores.
* **Scope**: Global (App-wide Context).

### `SettingsStore`
* **Shape (TypeScript interface)**:
  ```typescript
  export type ThemeMode = 'light' | 'dark' | 'system';

  export interface GameSettings {
    theme: ThemeMode;
    soundVolume: number; // 0.0 to 1.0
    isMuted: boolean;
    swipeSensitivity: number; // 1 to 5
    notificationsEnabled: boolean;
    developerModeEnabled: boolean;
    cheats: {
      isInvincible: boolean;
      speedOverride: number | null; // null means use default speed progression
      instantScoreBoost: number; // multiplier or flat addition
    };
  }

  export interface SettingsContextType {
    settings: GameSettings;
    updateSetting: <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => void;
    updateCheat: <K extends keyof GameSettings['cheats']>(key: K, value: GameSettings['cheats'][K]) => void;
    resetSettings: () => void;
  }
  ```
* **Purpose**: Manages user preferences, accessibility settings, volume controls, and developer cheat configurations.
* **Scope**: Global (App-wide Context).

### `LeaderboardStore`
* **Shape (TypeScript interface)**:
  ```typescript
  export interface LeaderboardEntry {
    name: string;
    score: number;
    timestamp: string; // ISO 8601 string
    speedLevel: number;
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
    submitScore: (entry: Omit<LeaderboardEntry, 'timestamp'>) => Promise<boolean>;
    clearLeaderboard: () => Promise<void>;
  }
  ```
* **Purpose**: Manages the top 10 local high scores, abstracting storage operations through a service layer to allow future backend integration.
* **Scope**: Global (Feature Context).

### `GameUIStateStore`
* **Shape (TypeScript interface)**:
  ```typescript
  export type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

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
  ```
* **Purpose**: Manages UI-related game states, triggering screen overlays (pause, game over), score displays, and screen-reader announcements.
* **Scope**: Feature (Play Route Context).

### `GameEngineRefStore`
* **Shape (TypeScript interface)**:
  ```typescript
  export interface Coordinate {
    x: number; // 0 to 19
    y: number; // 0 to 19
  }

  export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

  export interface GameEngineRefs {
    snake: Coordinate[];               // Head is index 0
    direction: Direction;              // Current moving direction
    inputQueue: Direction[];           // Buffer to prevent rapid self-collision
    food: Coordinate;                  // Current food position
    obstacles: Coordinate[];           // Future-proofing: obstacle coordinates
    gameLoopIntervalId: number | null; // Timer ID for the window.setInterval
    currentSpeedMs: number;            // Current dynamic tick rate in milliseconds
    isInvincible: boolean;             // QA Cheat Mode flag
    isAutopilotEnabled: boolean;       // Future-proofing: A* solver flag
  }
  ```
* **Purpose**: High-frequency mutable references bypass React's render cycle to maintain a 60 FPS UI rendering rate and lock step with the 100–150ms game loop without re-render lag.
* **Scope**: Component (Game Board Local Refs).

---

## Async State

This application abstracts storage operations using a `LeaderboardService` and `GameStorageService`. The async states below represent the status of these operations.

### Operation: `FetchLeaderboard`
* **Description**: Fetches the top 10 local high scores from the storage provider.
* **States**:
  * **Loading**: Active retrieval from storage.
  * **Success**: Data retrieved and loaded into the store.
  * **Error**: Failure to parse or retrieve stored data.
  * **Stale**: Data is older than the cache TTL.
* **Shape**:
  ```typescript
  export interface FetchLeaderboardAsyncState {
    status: 'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR';
    data: LeaderboardEntry[] | null;
    error: {
      code: 'READ_FAILED' | 'CORRUPTED_DATA';
      message: string;
    } | null;
    updatedAt: number | null; // Epoch timestamp
  }
  ```

### Operation: `SubmitScore`
* **Description**: Submits a newly achieved score to the leaderboard, sorting and pruning to keep only the top 10.
* **States**:
  * **Idle**: No submission in progress.
  * **Loading**: Validating and writing the score to storage.
  * **Success**: Score successfully saved; indicates if it qualified for the top 10.
  * **Error**: Write block or validation failure.
* **Shape**:
  ```typescript
  export interface SubmitScoreAsyncState {
    status: 'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR';
    result: {
      isTopTen: boolean;
      rank: number | null;
    } | null;
    error: {
      code: 'WRITE_FAILED' | 'INVALID_SCORE';
      message: string;
    } | null;
  }
  ```

### Operation: `SaveActiveGameState`
* **Description**: Serializes and saves the active game state (snake coordinates, direction, current score, speed) to storage for mid-game persistence.
* **States**:
  * **Idle**: No active save operation.
  * **Loading**: Serializing and writing state to local storage.
  * **Success**: State successfully persisted.
  * **Error**: Storage quota exceeded or serialization failed.
* **Shape**:
  ```typescript
  export interface SaveActiveGameStateAsync {
    status: 'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR';
    error: {
      code: 'QUOTA_EXCEEDED' | 'SERIALIZATION_ERROR';
      message: string;
    } | null;
  }
  ```

---

## Persistence

| State Key | Store | Persistence Location | Serialization Format | Reason |
| :--- | :--- | :--- | :--- | :--- |
| `snake_game_session` | `UserSessionStore` | `localStorage` | JSON String | Restores player nickname across browser refreshes to avoid forcing re-entry. |
| `snake_game_settings` | `SettingsStore` | `localStorage` | JSON String | Retains user preferences (theme, audio, sensitivity, developer mode) across game sessions. |
| `snake_game_leaderboard` | `LeaderboardStore` | `localStorage` | JSON String | Maintains the local top 10 high-score records permanently until manual clear. |
| `snake_game_active_state` | `GameUIStateStore` & `GameEngineRefStore` | `localStorage` | JSON String | Restores an active game session (snake coordinates, direction, score, speed) if the user refreshes mid-game. |

---

## Cache Rules

### Cache Key: `leaderboard_data`
* **TTL**: `10 seconds`
* **Invalidation Trigger**: 
  * A new score is submitted via `SubmitScore`.
  * Manual leaderboard reset is triggered in settings.
* **Stale-While-Revalidate behavior**: On route navigation to `/leaderboard`, return cached local data immediately. Trigger an asynchronous read check to verify data integrity. If changed, update the UI state reactively.
* **Max Stale Age**: `5 minutes`

### Cache Key: `user_settings`
* **TTL**: `Infinite`
* **Invalidation Trigger**:
  * User manually changes any setting in the `/settings` screen.
  * User toggles developer cheat codes in `/settings/developer`.
* **Stale-While-Revalidate behavior**: No revalidation required. Settings are strictly client-authoritative and loaded synchronously on app startup.
* **Max Stale Age**: `Infinite`

---

## Reset Rules

| Store Name | Logout Event | Session Expiry Event | Account Switch Event | App Restart Event | Manual Cache Clear Event |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **UserSessionStore** | Cleared (`nickname: null`, `isAuthenticated: false`) | Cleared (`nickname: null`, `isAuthenticated: false`) | Cleared (`nickname: null`, `isAuthenticated: false`) | Retained (Restored from `localStorage`) | Cleared (`nickname: null`, `isAuthenticated: false`) |
| **SettingsStore** | Retained | Retained | Retained | Retained (Restored from `localStorage`) | Reset to default settings |
| **LeaderboardStore** | Retained | Retained | Retained | Retained (Restored from `localStorage`) | Cleared (Empty array `[]`) |
| **GameUIStateStore** | Reset to `IDLE` | Reset to `IDLE` | Reset to `IDLE` | Restored if `snake_game_active_state` exists, otherwise reset to `IDLE` | Reset to `IDLE` |
| **GameEngineRefStore** | Cleared (Interval cleared, refs reset to defaults) | Cleared (Interval cleared, refs reset to defaults) | Cleared (Interval cleared, refs reset to defaults) | Restored if `snake_game_active_state` exists, otherwise reset to default coordinates | Cleared (Interval cleared, refs reset to defaults) |

---

## Local vs Server Boundary

### Client-Only State (Never sent to server)
* **Snake Coordinates & Direction**: High-frequency grid coordinates (`Coordinate[]`) and movement direction (`Direction`).
* **Input Queue Buffer**: Array of pending directions (`Direction[]`) used to prevent rapid keypress self-collisions.
* **Game Loop Interval ID**: The browser window timer reference (`number | null`).
* **Audio Engine Instances**: Howler.js sound objects, mute states, and volume levels.
* **Swipe Gesture Coordinates**: Touch start/end coordinates processed by `react-swipeable`.
* **Developer Cheat States**: Invincibility toggle (`isInvincible`), speed overrides, and instant score boost multipliers.

### Server-Authoritative State (Always re-fetched, never trusted from cache alone)
* *Note: In v1, this boundary is simulated via the `LeaderboardService` abstraction layer. In future versions, these will be fetched directly from a remote REST API.*
* **Global Top 10 Leaderboard**: The official high scores. Must be fetched on entering `/leaderboard` to ensure real-time accuracy.
* **Player Nickname Uniqueness**: Verification state checking if a nickname is already registered or banned.
* **Global Game Achievements**: Definitions of achievements and verification of unlock criteria (e.g., "Score 100 without dying").

---

## Cross-Store Dependencies

```
[UserSessionStore] ─── (Reads Nickname) ───► [LeaderboardStore]
                                                   ▲
                                                   │
                                            (Submits Score)
                                                   │
[GameEngineRefStore] ── (Triggers UI updates) ──► [GameUIStateStore]
         │                                         ▲
         ▼                                         │
(Reads Sensitivity & Cheats)                (Restores State)
         │                                         │
         ▼                                         │
  [SettingsStore] ─────────────────────────────────┘
```

### 1. `GameEngineRefStore` to `GameUIStateStore`
* **Dependency Direction**: `GameEngineRefStore` -> `GameUIStateStore`
* **Trigger**: 
  * Snake eats food: Increments score and updates speed level.
  * Snake collides with wall/self (and invincibility is `false`): Triggers game over.
* **Type**: Reactive (Dispatches React state actions from within the mutable game loop tick).

### 2. `GameUIStateStore` to `LeaderboardStore`
* **Dependency Direction**: `GameUIStateStore` -> `LeaderboardStore`
* **Trigger**: Game over event occurs, and the final score is submitted to the leaderboard.
* **Type**: Reactive (Asynchronous service call triggered on game-over state transition).

### 3. `GameEngineRefStore` to `SettingsStore`
* **Dependency Direction**: `GameEngineRefStore` -> `SettingsStore`
* **Trigger**: Game loop tick checks settings for active cheat codes (`isInvincible`, `speedOverride`) and mobile swipe sensitivity modifiers.
* **Type**: Synchronous (Reads directly from the Settings React Context ref during the game loop tick).

### 4. `SettingsStore` to DOM (Theme Engine)
* **Dependency Direction**: `SettingsStore` -> Document Root Element
* **Trigger**: Theme state changes between `light`, `dark`, or system preference.
* **Type**: Reactive (An effect hook monitors setting changes and updates the `classList` on `document.documentElement`).

---

## Files To Create/Edit

### 1. `src/types/state.ts`
* **Purpose**: Houses all TypeScript interfaces and types for every state store, async operation, and coordinate model. This ensures unified type safety across the game engine and UI.

### 2. `src/context/UserSessionContext.tsx`
* **Purpose**: Implements the `UserSessionStore` using React Context. Handles reading and writing the player's nickname from/to `localStorage` under the key `snake_game_session`.

### 3. `src/context/SettingsContext.tsx`
* **Purpose**: Implements the `SettingsStore` using React Context. Manages audio volume, dark/light theme classes, swipe sensitivity, and developer cheat flags. Synchronizes state to `localStorage` under `snake_game_settings`.

### 4. `src/context/LeaderboardContext.tsx`
* **Purpose**: Implements the `LeaderboardStore` using React Context. Connects to the `LeaderboardService` to fetch and submit scores. Handles async states for loading, success, and error.

### 5. `src/context/GameUIContext.tsx`
* **Purpose**: Implements the `GameUIStateStore` using React Context. Manages high-level game status (`IDLE`, `PLAYING`, `PAUSED`, `GAME_OVER`), current score, high score, and handles active game state persistence serialization.

### 6. `src/hooks/useGameEngine.ts`
* **Purpose**: The core game engine hook. Implements `GameEngineRefStore` using mutable React refs (`useRef`). Manages the high-frequency game loop, collision detection math, input queue buffering, food spawning, and coordinates. Emits state changes to `GameUIContext`.

### 7. `src/services/LeaderboardService.ts`
* **Purpose**: Interface and implementation for leaderboard storage. Currently handles reading/writing to `localStorage` under `snake_game_leaderboard`, but designed to easily swap with an Axios/Fetch API client in future versions.