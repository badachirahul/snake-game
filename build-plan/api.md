```markdown
# api.md

— Complete API and Integration Contract

This document specifies the complete API contracts, local asset schemas, third-party SDK integrations, webhook events, and versioning strategies for the modern browser-based Snake Game. 

To support the future transition from a client-side `LocalStorage` architecture to a remote backend database, we define a strict API contract. The `LeaderboardService` and `GameStorageService` in the frontend will interact with these contracts, allowing a seamless swap from local mock implementations to real HTTP endpoints.

---

## Backend Endpoints

### POST /api/v1/scores
- **Auth**: None (Anonymous/Guest players identified by nickname)
- **Request Body**:
```typescript
export interface ScoreSubmissionRequest {
  nickname: string;         // 1-15 characters, alphanumeric and spaces
  score: number;            // Non-negative integer
  speedLevel: number;       // Integer from 1 to 10
  durationSeconds: number;  // Total game duration in seconds
  timestamp: string;        // ISO 8601 string format: YYYY-MM-DDTHH:mm:ss.sssZ
  checksum: string;         // SHA-256 hash of (nickname + score + speedLevel + secret_salt) to prevent client-side tampering
}
```
- **Response (200)**:
```typescript
export interface ScoreSubmissionResponse {
  success: boolean;
  scoreId: string;          // UUIDv4 format
  rank: number;             // Current rank on the leaderboard (1-based)
  isNewHighScore: boolean;  // True if this is the player's personal best
  timestamp: string;        // Server-confirmed ISO 8601 timestamp
}
```
- **Error Responses**:

| Status Code | Error Code | Description |
| :--- | :--- | :--- |
| `400` | `INVALID_NICKNAME` | Nickname does not meet validation criteria (1-15 chars, alphanumeric). |
| `400` | `INVALID_SCORE` | Score or speed level is negative or mathematically impossible for the duration. |
| `403` | `CHECKSUM_MISMATCH` | The security checksum is invalid. Indicates potential client-side score tampering. |
| `429` | `RATE_LIMIT_EXCEEDED` | Too many score submission attempts from this IP address. |

- **Rate Limit**: 10 requests per 1 minute per IP address.
- **Notes**: Idempotent based on the client-provided `timestamp` and `checksum` combination. If the exact same score submission is retried due to network failure, the server returns the existing record without duplicating the entry.

---

### GET /api/v1/scores
- **Auth**: None
- **Request Body**: None (Query parameters only)
  - `limit` (optional integer, default: 10, max: 50)
  - `timeframe` (optional string enum: `all-time` | `weekly` | `daily`, default: `all-time`)
- **Response (200)**:
```typescript
export interface LeaderboardResponse {
  scores: Array<{
    rank: number;
    nickname: string;
    score: number;
    speedLevel: number;
    timestamp: string; // ISO 8601 format
  }>;
  totalEntries: number;
  retrievedAt: string; // ISO 8601 format
}
```
- **Error Responses**:

| Status Code | Error Code | Description |
| :--- | :--- | :--- |
| `400` | `INVALID_QUERY_PARAM` | Provided limit is non-numeric or timeframe is not supported. |
| `500` | `INTERNAL_SERVER_ERROR` | Database query failed or timed out. |

- **Rate Limit**: 60 requests per 1 minute per IP address.
- **Notes**: Results are cached on the server edge for 10 seconds to reduce database load.

---

### PUT /api/v1/players/game-state
- **Auth**: Required role: `Player` (Authenticated locally via session token in headers)
- **Request Body**:
```typescript
export interface GameStatePersistenceRequest {
  playerId: string;         // UUIDv4 identifying the local session
  nickname: string;         // Current active player nickname
  score: number;            // Current score at pause/refresh
  speedLevel: number;       // Current speed level
  snake: Array<{            // Coordinates of the snake body segments
    x: number;              // Grid coordinate X (0-19)
    y: number;              // Grid coordinate Y (0-19)
  }>;
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'; // Active heading direction
  food: {                   // Coordinates of active food
    x: number;
    y: number;
  };
  isPaused: boolean;
  updatedAt: string;        // ISO 8601 timestamp
}
```
- **Response (200)**:
```typescript
export interface GameStatePersistenceResponse {
  success: boolean;
  playerId: string;
  savedAt: string;          // ISO 8601 timestamp
}
```
- **Error Responses**:

| Status Code | Error Code | Description |
| :--- | :--- | :--- |
| `400` | `INVALID_COORDINATES` | Snake or food coordinates fall outside the 20x20 grid boundaries. |
| `401` | `UNAUTHORIZED` | Missing or invalid local session token in headers. |
| `413` | `PAYLOAD_TOO_LARGE` | Snake body length or payload size exceeds grid capacity limits. |

- **Rate Limit**: 30 requests per 1 minute per user session.
- **Notes**: This endpoint is called whenever the player pauses the game, or on a `beforeunload` browser event to ensure mid-game persistence.

---

### GET /api/v1/players/game-state/{playerId}
- **Auth**: Required role: `Player`
- **Request Body**: None
- **Response (200)**:
```typescript
export interface GameStateRetrievalResponse {
  playerId: string;
  nickname: string;
  gameState: {
    score: number;
    speedLevel: number;
    snake: Array<{ x: number; y: number }>;
    direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
    food: { x: number; y: number };
    isPaused: boolean;
  } | null; // Returns null if no active saved game exists for this ID
  retrievedAt: string; // ISO 8601 timestamp
}
```
- **Error Responses**:

| Status Code | Error Code | Description |
| :--- | :--- | :--- |
| `401` | `UNAUTHORIZED` | Session token does not match the requested `playerId`. |
| `404` | `PLAYER_NOT_FOUND` | No player session matching the provided `playerId` exists. |

- **Rate Limit**: 20 requests per 1 minute per user session.
- **Notes**: Used during application initialization to restore active gameplay state after an accidental browser refresh or tab closure.

---

## Local Asset Contracts

These static assets are bundled locally in the Vite asset pipeline and served directly to the client.

| Path | Format | Schema (TypeScript type) | Update Frequency |
| :--- | :--- | :--- | :--- |
| `public/manifest.json` | JSON | See `WebAppManifest` interface below | Static (Updated only during app configuration changes) |
| `src/assets/sounds/eat.mp3` | Binary (MPEG Audio) | N/A (Audio file, 44.1kHz, Mono, 128kbps) | Static (Never updated unless sound design changes) |
| `src/assets/sounds/crash.mp3` | Binary (MPEG Audio) | N/A (Audio file, 44.1kHz, Mono, 128kbps) | Static (Never updated unless sound design changes) |
| `src/assets/sounds/level-up.mp3` | Binary (MPEG Audio) | N/A (Audio file, 44.1kHz, Mono, 128kbps) | Static (Never updated unless sound design changes) |
| `src/assets/sounds/click.mp3` | Binary (MPEG Audio) | N/A (Audio file, 44.1kHz, Mono, 128kbps) | Static (Never updated unless sound design changes) |

### Web App Manifest Schema Definition
```typescript
export interface WebAppManifest {
  short_name: string;       // e.g., "Snake"
  name: string;             // e.g., "Retro Snake Game"
  icons: Array<{
    src: string;
    type: string;
    sizes: string;
    purpose?: 'any' | 'maskable' | 'monochrome';
  }>;
  start_url: string;        // e.g., "/play"
  background_color: string; // Hex color code
  theme_color: string;      // Hex color code
  display: 'standalone' | 'fullscreen' | 'minimal-ui' | 'browser';
  orientation: 'portrait' | 'landscape' | 'any';
}
```

---

## SDK Callback Contracts

### 1. react-swipeable
- **SDK Name**: `react-swipeable`
- **Callback/Event Name**: `onSwiped`
- **Payload Type**:
```typescript
export interface SwipeEventData {
  event: TouchEvent;         // Native browser touch event
  dir: 'Up' | 'Down' | 'Left' | 'Right'; // Detected swipe direction
  absX: number;              // Absolute delta X in pixels
  absY: number;              // Absolute delta Y in pixels
  velocity: number;          // Swipe velocity in px/ms
  vxvy: [number, number];    // Velocity vector components [vx, vy]
}
```
- **Handling Rule**:
  1. Map the string direction `dir` to the game engine's direction commands: `Up` -> `UP`, `Down` -> `DOWN`, `Left` -> `LEFT`, `Right` -> `RIGHT`.
  2. To prevent self-collision, push the mapped direction into the input queue buffer instead of mutating the snake direction directly.
  3. Provide subtle visual feedback (e.g., a ripple effect) at the coordinate where the swipe originated.

### 2. Howler.js
- **SDK Name**: `howler`
- **Callback/Event Name**: `onloaderror` / `onplayerror`
- **Payload Type**:
```typescript
export type HowlerErrorId = number; // Sound ID within the Howl instance
export type HowlerErrorMessage = string | Error; // Root cause description
```
- **Handling Rule**:
  1. Log the audio load or playback error to the console for debugging.
  2. **Explicit Failure Handling**: Do not block gameplay or crash the loop. Automatically set `audioState.muted = true` in the application state and display a non-intrusive console warning.
  3. Allow the player to attempt to re-enable audio via the Settings screen toggle, which calls `.load()` on the failed `Howl` instances.

---

## Webhooks

We define an outbound webhook contract to support future integrations with community leaderboards, Discord notifications, or tournament platforms.

| Direction | Event Type | Payload Type | Verification Method | Retry Policy |
| :--- | :--- | :--- | :--- | :--- |
| Outbound | `leaderboard.high_score_achieved` | `HighScoreWebhookPayload` | HMAC-SHA256 signature in `X-Snake-Signature` header | Exponential backoff (5 attempts, max interval 1 hour) |

### HighScoreWebhookPayload Schema
```typescript
export interface HighScoreWebhookPayload {
  eventId: string;          // UUIDv4 unique event identifier
  eventType: 'leaderboard.high_score_achieved';
  occurredAt: string;       // ISO 8601 timestamp
  data: {
    nickname: string;
    score: number;
    speedLevel: number;
    rank: number;           // Current global rank achieved
    gameDurationSeconds: number;
  };
}
```

#### Verification Method Details
The outbound webhook payload is signed using a shared secret key. The receiving server must compute the HMAC-SHA256 hash of the raw request body using the shared secret and verify that it matches the signature provided in the `X-Snake-Signature` header.

---

## Consumed External APIs

The application runs entirely client-side in its MVP state, meaning it does not make external HTTP requests to third-party APIs. However, it heavily consumes the browser's storage and media APIs.

| Service | Endpoints Used | Auth Method | What Happens If Unavailable | Rate Limit Budget |
| :--- | :--- | :--- | :--- | :--- |
| **Browser LocalStorage** | `getItem`, `setItem`, `clear` | None (Sandboxed by browser origin) | Fall back to in-memory non-persistent state. Display a persistent toast warning: *"Storage full or disabled. High scores and settings will not be saved."* | Unlimited (Subject to browser disk space limits, typically 5MB) |
| **Browser Media Queries** | `window.matchMedia('(prefers-color-scheme: dark)')` | None | Defaults to Light Theme. User can still manually toggle the theme in Settings. | N/A (Synchronous local API) |

---

## Versioning

### API

Versioning Strategy
- **URL Versioning**: All future remote backend API endpoints will be prefixed with `/api/v1/`.
- **Breaking Changes**: Any change that alters the structure of mandatory request parameters, removes fields from responses, or changes error codes will increment the version prefix to `/api/v2/`.
- **Non-Breaking Changes**: Adding optional request parameters or introducing new fields to responses will be done under the current active version without incrementing the major version.

### Deprecation Policy
1. **Notification**: When an API version is deprecated, the server will return a `Deprecation: true` HTTP header along with a `Link` header pointing to the migration documentation.
2. **Sunset Window**: Deprecated API versions will remain active and supported for exactly 6 months from the initial deprecation announcement.
3. **Termination**: After the 6-month sunset window, the deprecated endpoints will return an HTTP status code `410 Gone` with the error code `API_VERSION_DEPRECATED`.

---

## Files To Create/Edit

To implement this API and integration contract, the following files must be created or edited in the codebase:

| Project Path | Action | Why File Is Needed / Role in Contract |
| :--- | :--- | :--- |
| `src/types/api.ts` | **Create** | Declares all TypeScript interfaces for request payloads, response payloads, error payloads, and webhook definitions. |
| `src/services/LeaderboardService.ts` | **Create** | Defines the `ILeaderboardService` interface and its initial `LocalStorage` implementation, ensuring clean separation for future backend API integration. |
| `src/services/GameStorageService.ts` | **Create** | Manages saving and restoring active game states using the `GameStatePersistenceRequest` and `GameStateRetrievalResponse` contract models. |
| `src/hooks/useSwipeControls.ts` | **Create** | Integrates the `react-swipeable` SDK, mapping swipe gestures to the direction queue while respecting the input buffering logic. |
| `src/hooks/useGameAudio.ts` | **Create** | Integrates `Howler.js` for audio effects, enforcing the explicit failure handling rules when audio files fail to load or play. |
```