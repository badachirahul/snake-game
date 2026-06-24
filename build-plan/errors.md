```markdown
# errors.md

— Error Handling and Observability Specification

This document defines the complete error taxonomy, user-facing messaging, logging standards, retry policies, UI error boundaries, observability thresholds, and manual recovery playbooks for the React 19 Snake Game.

---

## Error Taxonomy

The application classifies all runtime, storage, and asset errors into the following taxonomy.

| Error Code | Category | Description | Severity | User-Facing |
| :--- | :--- | :--- | :--- | :--- |
| `ERR_STORAGE_READ_001` | Storage | Failed to read high scores or player session from `LocalStorage`. | Medium | Yes |
| `ERR_STORAGE_WRITE_002` | Storage | Failed to write high scores or session state to `LocalStorage` (e.g., QuotaExceededError). | High | Yes |
| `ERR_GAME_STATE_CORRUPT_003` | Game Engine | Saved active game state exists but contains invalid coordinates, negative scores, or corrupt schemas. | Medium | Yes |
| `ERR_AUDIO_LOAD_004` | Audio | Howler.js failed to load or decode local audio assets (eat, crash, level-up, click). | Low | No |
| `ERR_AUDIO_PLAY_005` | Audio | Browser blocked audio playback due to lack of user interaction (Autoplay Policy). | Low | No |
| `ERR_ROUTE_NOT_FOUND_006` | Navigation | User navigated to an invalid route outside of `/`, `/play`, `/leaderboard`, and `/settings`. | Low | Yes |
| `ERR_DEV_MODE_AUTH_007` | Authentication | Developer passcode verification failed or Konami Code sequence timed out. | Low | Yes |
| `ERR_CRITICAL_LOOP_008` | Game Engine | Game loop crashed due to unhandled coordinate calculations, direction state conflicts, or render exceptions. | Critical | Yes |

---

## User-Facing Messages

When an error is marked as user-facing, the UI must display the exact copy specified below. These messages are designed to be friendly, non-technical, and actionable.

| Error Code | Message Title | Message Body | Recovery Action Shown |
| :--- | :--- | :--- | :--- |
| `ERR_STORAGE_READ_001` | Profile Loading Failed | We couldn't load your saved profile and high scores. You can still play, but your scores may not save. | [Try Reloading] [Continue as Guest] |
| `ERR_STORAGE_WRITE_002` | Storage is Full | We couldn't save your high score or game progress because your browser storage is full. | [Free Up Space & Retry] [Ignore] |
| `ERR_GAME_STATE_CORRUPT_003` | Saved Game Corrupted | Your previous suspended game could not be restored because the save file was corrupted. | [Start New Game] |
| `ERR_ROUTE_NOT_FOUND_006` | Page Not Found | The page you are looking for does not exist. Let's get you back to the game! | [Go to Main Menu] |
| `ERR_DEV_MODE_AUTH_007` | Access Denied | The developer passcode entered is incorrect. Please check the code and try again. | [Try Again] [Cancel] |
| `ERR_CRITICAL_LOOP_008` | Game Crashed | The game encountered an unexpected error and had to stop. Your current score has been preserved. | [Restart Game] |

---

## Logging

### Log Levels

*   **DEBUG**: Detailed game loop ticks, input queue buffer states, coordinate updates, and audio trigger events. Only enabled in development environments.
*   **INFO**: Successful game starts, game pauses, game-over events, new high scores achieved, settings changes, and successful dev-mode activations.
*   **WARN**: Audio autoplay blocks (`ERR_AUDIO_PLAY_005`), non-fatal storage read issues, or minor input lag spikes (>50ms delay in processing a tick).
*   **ERROR**: Storage write failures (`ERR_STORAGE_WRITE_002`), state corruption (`ERR_GAME_STATE_CORRUPT_003`), routing errors, and critical game loop crashes (`ERR_CRITICAL_LOOP_008`).

### Context

Metadata
Every log entry must automatically append the following metadata object:
```json
{
  "timestamp": "ISO 8601 UTC string (e.g., 2026-06-23T10:15:30.123Z)",
  "requestId": "Client-generated UUIDv4 per browser session",
  "userIdHash": "SHA-256 hash of the player's nickname (or 'anonymous' if not set)",
  "environment": "production | staging | development",
  "appVersion": "1.0.0",
  "device": {
    "userAgent": "Navigator UserAgent string",
    "screenResolution": "1920x1080",
    "isTouchDevice": true
  }
}
```

### PII Redaction Rules
*   **Assumption**: To comply with privacy standards while maintaining local leaderboards, raw player nicknames are considered PII.
*   **Rule**: Never log raw nicknames, passcodes, or session tokens.
*   **Specific Field Redactions**:
    *   `nickname`: Must be transformed to `SHA-256(nickname)` before logging.
    *   `dev_passcode`: Must be replaced with the literal string `[REDACTED]`.
    *   `localStorage` dumps: Any dump of local storage for debugging must pass through a filter that strips out the raw `name` field from the leaderboard array.

---

## Retry Strategy

To handle transient failures (such as temporary storage locks or asset loading delays), the application implements the following automated retry policies.

| Operation | Max Attempts | Backoff Type | Initial Delay | Max Delay | Retry Condition | Abandon Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Audio Asset Load** | 3 | Exponential | 1000ms | 4000ms | Network load failure or decoding error returned by Howler.js. | Disable sound effects for the current session; log `ERR_AUDIO_LOAD_004` as WARN. |
| **State Auto-Save** | 2 | Linear | 500ms | 1000ms | `LocalStorage` write fails due to temporary lock or resource contention. | Disable auto-save for the current active run; notify user via toast: "Auto-save failed. Keep playing without closing your browser." |
| **Leaderboard Write** | 3 | Exponential | 200ms | 1000ms | `QuotaExceededError` or write failure. | Attempt to prune the oldest score outside the Top 10, then retry once. If it still fails, discard write and show `ERR_STORAGE_WRITE_002` modal. |

---

## Error Boundaries

React 19 Error Boundaries are placed strategically to prevent a single component failure from crashing the entire application.

```text
Root App Component
 └── AppErrorBoundary (Fallback: Full Page Crash Screen)
      ├── Navigation / Router
      └── Game Screen Layout
           ├── Header & Settings
           └── GamePlayErrorBoundary (Fallback: Game Reset Panel)
                └── GameCanvas / GameBoard (Core Engine)
```

### 1. AppErrorBoundary (Root Level)
*   **Placement**: Wraps the entire `<RouterProvider>` component in `src/main.tsx`.
*   **Fallback UI**: A clean, full-screen minimalist error page with the game logo, a friendly message ("Something went wrong with the game container"), and a single prominent button: **[Reload Application]** (which triggers `window.location.reload()`).
*   **Logging**: Captures the unhandled React component stack trace and dispatches an `ERROR` level log with code `ERR_CRITICAL_LOOP_008` to the logging utility.

### 2. GamePlayErrorBoundary (Game Screen Level)
*   **Placement**: Wraps the `<GameBoard>` component inside `/play` route.
*   **Fallback UI**: Renders inside the 20x20 grid container. It displays a retro-themed static error box: "Game Loop Interrupted." It displays the player's current score up to the crash point and a button: **[Restart Match]** (which resets the game engine state ref and re-initializes the loop).
*   **Logging**: Logs the exact coordinate state, snake length, direction queue, and speed level at the moment of the crash.

### 3. LeaderboardErrorBoundary (Leaderboard Component Level)
*   **Placement**: Wraps the `<LeaderboardTable>` component inside `/leaderboard` route.
*   **Fallback UI**: Renders a placeholder table with 10 empty rows showing "Leaderboard temporarily unavailable" and a button: **[Clear & Reset Leaderboard]**.
*   **Logging**: Logs `ERR_STORAGE_READ_001` with the raw exception message from the browser's storage engine.

---

## Alerting & Observability

*   **Assumption**: As a client-side web application deployed on Vercel with no dedicated backend server in v1, alerting relies on client-side logging captured via console overrides, which can be hooked into lightweight external monitoring if added later. For v1, we establish thresholds that trigger console-based alerts and mock integration hooks.

### Alerting Thresholds

| Error Code | Threshold | Window | Severity | Escalation Channel |
| :--- | :--- | :--- | :--- | :--- |
| `ERR_CRITICAL_LOOP_008` | $\ge 3$ occurrences | 5 minutes | Critical | Developer Console Alert / Sentry Mock Dispatch |
| `ERR_STORAGE_WRITE_002` | $\ge 5$ occurrences | 10 minutes | High | Developer Console Alert |
| `ERR_GAME_STATE_CORRUPT_003`| $\ge 2$ occurrences | 1 minute | Medium | Silent Log |

### On-Call Escalation Path (1-Developer Team)
1.  **Trigger**: Client-side error threshold exceeded.
2.  **Notification**: The application dispatches a structured error payload to a configured webhook (e.g., Discord/Slack channel dedicated to game crashes) if internet connectivity is active.
3.  **Action**: Developer reviews the payload containing the redacted state context to reproduce the coordinate collision or storage bug.

---

## Recovery Playbook

### Playbook 1: Storage Quota Exceeded (`ERR_STORAGE_WRITE_002`)
*   **Symptoms**: High scores are not saving; "Storage is Full" modal appears repeatedly; console shows `QuotaExceededError` on `localStorage.setItem`.
*   **Manual Recovery Steps**:
    1.  Instruct the user to open the **Settings** menu in the game.
    2.  Click the **[Clear Cache & Reset Leaderboard]** button. This executes `localStorage.removeItem('snake_game_leaderboard')` and re-initializes an empty Top 10 array.
    3.  If the error persists, instruct the user to check their browser's site settings:
        *   Navigate to Browser Settings -> Privacy and Security -> Site Settings -> View permissions and data stored across sites.
        *   Search for the game's domain and click **Clear Data**.
    4.  Reload the game.

### Playbook 2: Game Loop Freeze / Coordinate Crash (`ERR_CRITICAL_LOOP_008`)
*   **Symptoms**: Snake stops moving; keyboard inputs do not respond; screen-reader remains silent; game timer freezes.
*   **Manual Recovery Steps**:
    1.  Press `Escape` or click the on-screen **Pause** button to force-break the current tick cycle.
    2.  If the UI is completely frozen, perform a hard refresh: `Ctrl + F5` (Windows) or `Cmd + Shift + R` (Mac).
    3.  If the game freezes immediately upon reload, the auto-saved active game state is corrupted. Execute the **State Purge Sequence**:
        *   Append `?purge=true` to the game URL (e.g., `https://snake.vercel.app/play?purge=true`).
        *   The application detects this query parameter on load, clears the active game state key (`snake_game_active_state`), and redirects to the main menu.

### Playbook 3: Corrupted State Loop (`ERR_GAME_STATE_CORRUPT_003`)
*   **Symptoms**: The game loads into an infinite loading spinner or crashes immediately with an error boundary screen upon opening the app.
*   **Manual Recovery Steps**:
    1.  Open the browser developer console (`F12`).
    2.  Execute the following command in the console:
        ```javascript
        localStorage.removeItem('snake_game_session');
        localStorage.removeItem('snake_game_active_state');
        window.location.reload();
        ```
    3.  This resets the player's session and active game state to factory defaults without wiping their historical leaderboard scores.

---

## Files To Create/Edit

To implement this error handling and observability specification, the following files must be created or edited in the codebase:

| File Path | Action | Description / Purpose |
| :--- | :--- | :--- |
| `src/utils/logger.ts` | **Create** | Implements the structured logging utility. Handles log levels (DEBUG, INFO, WARN, ERROR), appends context metadata, hashes the player's nickname, and redacts developer passcodes. |
| `src/components/ErrorBoundary.tsx` | **Create** | Implements the React 19 class-based Error Boundaries (`AppErrorBoundary`, `GamePlayErrorBoundary`, and `LeaderboardErrorBoundary`) with custom fallback UIs and logging triggers. |
| `src/services/StorageService.ts` | **Create/Edit** | Wraps all `LocalStorage` operations with robust try-catch blocks, handles `QuotaExceededError`, implements the auto-save retry logic, and validates schemas to prevent corruption. |
| `src/hooks/useGameLoop.ts` | **Edit** | Integrates defensive try-catch blocks inside the core game tick handler to catch coordinate math exceptions and bubble them up to the `GamePlayErrorBoundary`. |
| `src/services/AudioService.ts` | **Create/Edit** | Manages Howler.js audio assets. Implements exponential backoff retries for loading failures and gracefully handles browser autoplay block warnings. |
| `src/main.tsx` | **Edit** | Wraps the application root with `AppErrorBoundary` and configures global unhandled rejection event listeners. |
```