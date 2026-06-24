```markdown
# Schema Contract: Snake Game

This document defines the complete data contract, storage schemas, JSON payloads, event interfaces, enums, database indexes, and migration strategies for the modern browser-based Snake Game.

---

## Database Schema

While the MVP runs entirely client-side using `LocalStorage`, the data layer is architected using a relational/document model. This ensures that the `LeaderboardService` abstraction can seamlessly transition to a remote relational database (e.g., PostgreSQL) or document store (e.g., MongoDB) in future releases.

```
  +------------------+             +------------------+
  |     players      | 1         N |      scores      |
  |------------------|-------------|------------------|
  | id (PK)          |             | id (PK)          |
  | nickname         |             | player_id (FK)   |
  | created_at       |             | score            |
  +------------------+             | speed_level      |
           | 1                     | achieved_at      |
           |                       +------------------+
           | 1
  +------------------+             +------------------+
  |   game_states    |             |     settings     |
  |------------------|             |------------------|
  | id (PK)          |             | id (PK)          |
  | player_id (FK)   |             | player_id (FK)   |
  | board_width      |             | theme            |
  | board_height     |             | sound_muted      |
  | snake_body (JSON)|             | notifications_   |
  | direction        |             |   muted          |
  | food_position    |             | control_type     |
  | score            |             | updated_at       |
  | speed            |             +------------------+
  | is_paused        |
  | is_invincible    |
  | updated_at       |
  +------------------+
```

### Table: `players`
Stores unique player profiles created before starting a game.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Unique, Not Null | Unique identifier for the player. |
| `nickname` | `VARCHAR(50)` | Unique, Not Null | Chosen handle/display name. |
| `created_at` | `TIMESTAMP` | Not Null, Default: NOW() | Timestamp when the profile was created. |

### Table: `scores`
Stores historical high scores for the global and local leaderboards.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Unique, Not Null | Unique identifier for the score entry. |
| `player_id` | `UUID` | Foreign Key (`players.id`), Not Null | Reference to the player who achieved this score. |
| `score` | `INTEGER` | Not Null, Check (score >= 0) | The final score achieved. |
| `speed_level` | `INTEGER` | Not Null, Check (speed_level >= 1) | The speed level reached when the game ended. |
| `achieved_at` | `TIMESTAMP` | Not Null, Default: NOW() | Timestamp when the score was recorded. |

*Relationship: `players` (1) to `scores` (N)*

### Table: `game_states`
Stores active, mid-game states to allow seamless recovery across browser refreshes.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Unique, Not Null | Unique identifier for the saved state. |
| `player_id` | `UUID` | Foreign Key (`players.id`), Nullable | Reference to the player (null if anonymous). |
| `board_width` | `INTEGER` | Not Null, Default: 20 | Width of the grid. |
| `board_height` | `INTEGER` | Not Null, Default: 20 | Height of the grid. |
| `snake_body` | `TEXT` | Not Null | JSON-serialized array of coordinates `Array<{x: number, y: number}>`. |
| `direction` | `VARCHAR(10)` | Not Null | Current active direction vector (`UP`, `DOWN`, `LEFT`, `RIGHT`). |
| `food_position` | `TEXT` | Not Null | JSON-serialized coordinate `{x: number, y: number}` of the active food. |
| `score` | `INTEGER` | Not Null | Current cumulative score. |
| `speed` | `INTEGER` | Not Null | Current game loop interval duration in milliseconds. |
| `is_paused` | `BOOLEAN` | Not Null, Default: FALSE | Whether the game was paused when saved. |
| `is_invincible` | `BOOLEAN` | Not Null, Default: FALSE | Cheat mode flag: ignores self and wall collisions. |
| `updated_at` | `TIMESTAMP` | Not Null, Default: NOW() | Timestamp of the last auto-save. |

*Relationship: `players` (1) to `game_states` (1)*

### Table: `settings`
Stores user preferences for audio, accessibility, and themes.

| Field | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | Primary Key, Unique, Not Null | Unique identifier for the settings record. |
| `player_id` | `UUID` | Foreign Key (`players.id`), Nullable | Reference to the player (null if guest/anonymous). |
| `theme` | `VARCHAR(10)` | Not Null, Default: 'system' | Visual theme: `light`, `dark`, or `system`. |
| `sound_muted` | `BOOLEAN` | Not Null, Default: FALSE | Global audio mute toggle. |
| `notifications_muted` | `BOOLEAN` | Not Null, Default: FALSE | Visual toast notification mute toggle. |
| `control_type` | `VARCHAR(15)` | Not Null, Default: 'keyboard' | Primary interaction mode: `keyboard` or `swipe`. |
| `updated_at` | `TIMESTAMP` | Not Null, Default: NOW() | Timestamp of the last settings change. |

*Relationship: `players` (1) to `settings` (1)*

---

## Local Storage / AsyncStorage

The client-side persistence layer uses standardized namespace keys to prevent collisions with other applications running on the same origin.

| Key | Value Type | Purpose | TTL |
| :--- | :--- | :--- | :--- |
| `snake_v1_player` | `string` (JSON) | Stores the current active player's profile (`PlayerProfile`). | Persistent |
| `snake_v1_leaderboard` | `string` (JSON) | Local top-10 high scores array (`LeaderboardEntry[]`). | Persistent |
| `snake_v1_active_state` | `string` (JSON) | Serialized mid-game state (`ActiveGameState`) for page-reload recovery. | Cleared on Game Over |
| `snake_v1_settings` | `string` (JSON) | User-configured preferences (`GameSettings`). | Persistent |
| `snake_v1_version` | `string` | Tracks the schema version of stored local data. | Persistent |

---

## JSON Contracts

All structured payloads passed between modules, hooks, and services are strictly typed in TypeScript.

### Core Game Types

```typescript
export interface Coordinate {
  x: number;
  y: number;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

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
}

export interface GameSettings {
  theme: 'light' | 'dark' | 'system';
  soundMuted: boolean;
  notificationsMuted: boolean;
  controlType: 'keyboard' | 'swipe';
}

export interface ActiveGameState {
  boardSize: {
    width: number;
    height: number;
  };
  snake: Coordinate[];
  direction: Direction;
  directionQueue: Direction[]; // Input buffer queue to prevent self-collision
  food: Coordinate;
  score: number;
  speed: number;
  isPaused: boolean;
  isInvincible: boolean; // Cheat flag
  lastUpdated: string; // ISO 8601 Timestamp
}
```

### API

& Service Contracts (LeaderboardService Interface)

This interface decouples the UI from the persistence engine, allowing an easy swap from `LocalStorage` to a remote REST/GraphQL API.

```typescript
export interface ILeaderboardService {
  /**
   * Fetches the top N high scores.
   */
  getTopScores(limit: number): Promise<LeaderboardEntry[]>;

  /**
   * Submits a new score. Returns true if it qualified for the top leaderboard.
   */
  submitScore(playerName: string, score: number, speedLevel: number): Promise<boolean>;

  /**
   * Clears all local high scores.
   */
  clearLeaderboard(): Promise<void>;
}

// Request/Response payloads for future remote API integration
export interface PostScoreRequest {
  nickname: string;
  score: number;
  speedLevel: number;
}

export interface PostScoreResponse {
  success: boolean;
  isNewHighScore: boolean;
  rank: number;
  leaderboard: LeaderboardEntry[];
}

export interface GetLeaderboardResponse {
  leaderboard: LeaderboardEntry[];
}
```

---

## Events

The game architecture relies on an event-driven model for decoupled systems like sound effects, screen readers (accessibility), and toast notifications.

### Event Definitions

| Event Name | Payload Type | Producer | Consumer | Trigger |
| :--- | :--- | :--- | :--- | :--- |
| `GAME_STARTED` | `GameStartedPayload` | Game Engine | Sound, UI, Screen Reader | Player clicks "Start" or "Restart" |
| `GAME_PAUSED` | `GamePausedPayload` | Game Engine | Sound, UI | Player pauses the game |
| `GAME_RESUMED` | `GameResumedPayload` | Game Engine | Sound, UI | Player resumes the game |
| `SNAKE_MOVED` | `SnakeMovedPayload` | Game Engine | UI Renderer | Every tick of the game loop |
| `FOOD_EATEN` | `FoodEatenPayload` | Game Engine | Sound, UI, Screen Reader | Snake head lands on the food coordinate |
| `SPEED_INCREASED` | `SpeedIncreasedPayload` | Game Engine | Sound, UI | Score threshold crossed, loop speed increases |
| `GAME_OVER` | `GameOverPayload` | Game Engine | Sound, UI, Leaderboard, Screen Reader | Snake hits wall or self (without invincibility) |
| `NEW_HIGH_SCORE` | `NewHighScorePayload` | Leaderboard | Sound, UI, Screen Reader | Score qualifies for the local Top 10 |
| `CHEAT_TOGGLED` | `CheatToggledPayload` | Dev Panel | Game Engine, UI | Dev toggles invincibility or triggers instant score boost |

### Event Payload Interfaces

```typescript
export interface GameStartedPayload {
  playerId: string;
  nickname: string;
  boardSize: { width: number; height: number };
  initialSpeed: number;
}

export interface GamePausedPayload {
  score: number;
  position: Coordinate;
}

export interface GameResumedPayload {
  score: number;
}

export interface SnakeMovedPayload {
  head: Coordinate;
  body: Coordinate[];
  direction: Direction;
}

export interface FoodEatenPayload {
  newScore: number;
  foodCoordinate: Coordinate;
  nextFoodCoordinate: Coordinate;
}

export interface SpeedIncreasedPayload {
  newSpeed: number;
  level: number;
}

export interface GameOverPayload {
  finalScore: number;
  reason: 'WALL_COLLISION' | 'SELF_COLLISION';
  durationSeconds: number;
}

export interface NewHighScorePayload {
  playerName: string;
  score: number;
  rank: number;
}

export interface CheatToggledPayload {
  cheatType: 'INVINCIBILITY' | 'SPEED_OVERRIDE' | 'INSTANT_SCORE';
  enabled: boolean;
  value?: number;
}
```

---

## Enums & Constants

### Game Constants
```typescript
export const GAME_CONSTANTS = {
  GRID_SIZE: 20, // 20x20 board
  INITIAL_SPEED_MS: 150, // Starting tick rate
  MIN_SPEED_MS: 50, // Maximum speed cap
  SPEED_DECREMENT_MS: 10, // Speed increase step per level
  SCORE_PER_FOOD: 10, // Base points per food
  LEVEL_UP_THRESHOLD: 50, // Score points required to increase speed level
  MAX_LEADERBOARD_ENTRIES: 10, // Top 10 scores preserved
} as const;
```

### Enums

#### Theme
Defines the visual skin of the application.
*   `LIGHT`: Clean minimalist light layout.
*   `DARK`: High-contrast dark layout.
*   `SYSTEM`: Inherits user's operating system preference via `prefers-color-scheme`.

#### ControlType
Defines the input mechanism.
*   `KEYBOARD`: Standard arrow keys or WASD inputs.
*   `SWIPE`: Touchscreen gesture controls using `react-swipeable`.

#### SoundEffect
Maps to local sound files loaded by Howler.js.
*   `MOVE`: Subtle click sound when snake advances (optional/low volume).
*   `EAT`: High-pitched chime when food is consumed.
*   `LEVEL_UP`: Uplifting melody when speed level increases.
*   `COLLIDE`: Low-frequency impact sound on game over.
*   `CLICK`: General UI button press sound.

#### GameStatus
Tracks the internal state machine of the game engine.
*   `IDLE`: Waiting on the home screen (nickname entry).
*   `PLAYING`: Game loop is actively ticking.
*   `PAUSED`: Game loop is suspended; board remains fully visible.
*   `GAME_OVER`: Collision occurred; final score and leaderboard entry screen displayed.

---

## Indexes

If the database is migrated to a relational database (e.g., PostgreSQL), the following indexes are required to keep queries highly performant:

| Index Name | Table | Fields | Query It Optimizes |
| :--- | :--- | :--- | :--- |
| `idx_scores_score_desc` | `scores` | `score DESC, achieved_at ASC` | Fetching the top global leaderboard entries efficiently. |
| `idx_players_nickname` | `players` | `nickname` | Player lookup during profile creation and login validation. |
| `idx_scores_player_id` | `scores` | `player_id` | Fetching historical scores for a specific player profile. |
| `idx_game_states_player_id` | `game_states` | `player_id` | Resuming active sessions quickly upon game load. |

---

## Migration Notes

To ensure zero-downtime upgrades and avoid breaking client-side storage when pushing new versions of the game, we implement a strict version-based migration strategy.

### Versioning Strategy
Every write to `LocalStorage` is tagged with a schema version stored in `snake_v1_version`.
*

**Current Schema Version:** `1.0.0`
*   If a user loads the app with an older version (or no version tag), a migration runner parses and transforms the data before bootstrapping the game.

### Migration Runner Implementation Sketch
```typescript
const CURRENT_SCHEMA_VERSION = '1.0.0';

export function runMigrations(): void {
  const storedVersion = localStorage.getItem('snake_v1_version');

  if (!storedVersion) {
    // Legacy migration: Convert old single-integer high score to Top 10 format
    const legacyHighScore = localStorage.getItem('high_score');
    if (legacyHighScore) {
      const scoreVal = parseInt(legacyHighScore, 10);
      if (!isNaN(scoreVal)) {
        const initialLeaderboard: LeaderboardEntry[] = [{
          id: 'legacy-id',
          playerName: 'Player',
          score: scoreVal,
          speedLevel: 1,
          timestamp: new Date().toISOString()
        }];
        localStorage.setItem('snake_v1_leaderboard', JSON.stringify(initialLeaderboard));
      }
      localStorage.removeItem('high_score');
    }
  }

  // Set current version to mark migration completion
  localStorage.setItem('snake_v1_version', CURRENT_SCHEMA_VERSION);
}
```

### Forward/Backward Compatibility
*

**Field Additions:** Any new fields added to `GameSettings` or `ActiveGameState` must be marked as optional in TypeScript and must fall back to default values during JSON parsing.
*

**Field Deprecations:** Deprecated fields must not be deleted immediately. They should be marked `@deprecated` in TypeScript and preserved in the migration runner until the next major release.

---

## Files To Create/Edit

These files must be created or updated to implement the data contract and state management architecture described above.

| File Path | Purpose |
| :--- | :--- |
| `src/types/game.ts` | Houses all core game engine types: `Coordinate`, `Direction`, `ActiveGameState`, and `GameStatus`. |
| `src/types/storage.ts` | Defines types for local storage schemas, player profiles, and settings. |
| `src/services/LeaderboardService.ts` | Implements the `ILeaderboardService` interface using `LocalStorage` with support for migration to remote APIs. |
| `src/hooks/useGameLoop.ts` | Custom hook managing the core game tick, collision detection, and input queue buffering. |
| `src/hooks/useLocalStorage.ts` | Type-safe React hook for reading, writing, and syncing state with `LocalStorage`. |
| `src/context/GameContext.tsx` | React Context providing global UI state, user settings, active player profile, and audio control. |
| `src/utils/migrations.ts` | Implements the client-side migration runner to handle schema transitions seamlessly. |
```