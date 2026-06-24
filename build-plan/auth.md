```markdown
# Identity and Access Specification (auth.md)

This document defines the client-side identity model, role-based access controls, session lifecycle, and security rules for the Snake Game. It ensures a clear separation between standard players and QA/developers, protects leaderboard integrity, and provides a seamless transition path to a future remote backend.

---

## Identity Model

The Snake Game operates primarily as a local client-side application. To support personalized high scores, game state persistence, and developer testing, the application implements a lightweight local identity model.

### 1. Player Identity (Anonymous/Guest)
*   **Identification**: Users are identified by a self-selected, non-unique `nickname` (1–15 characters, alphanumeric and spaces).
*   **Storage**: The active session is stored in React state (memory) and persisted in `LocalStorage` under the key `snake_game_session`.
*   **Multi-Identity Rules**: Since authentication is local, multiple users sharing the same browser/device share the same local leaderboard and settings. Users can change their active nickname in the Settings or Welcome screen, which updates the active session without deleting historical scores of other nicknames.

### 2. Developer/QA Identity
*   **Identification**: Elevated session status unlocked by entering a specific developer passcode (`SNAKEDEV2026`) or executing the Konami Code sequence (`ArrowUp`, `ArrowUp`, `ArrowDown`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `ArrowLeft`, `ArrowRight`, `b`, `a`) on any non-input screen.
*   **Storage**: The developer flag is stored strictly in `SessionStorage` (`snake_game_dev_mode: "true"`) and React memory. It is never persisted in `LocalStorage` to prevent users from permanently locking their browser into a cheat-enabled state.

---

## Roles & Permissions

The system enforces three distinct roles to govern access to game features, settings, and developer tools.

### 1. Guest
An unauthenticated user who has not yet chosen a nickname.
*   **Explicit Permissions**:
    *   Read-only access to the `/leaderboard` screen.
    *   Read-only access to the `/settings` screen (can toggle light/dark theme and mute sound).
    *   Access to the `/` (Welcome) screen to enter a nickname.
*   **Explicit Restrictions**:
    *   Cannot access the `/play` screen.
    *   Cannot trigger the game loop or record scores.
    *   Cannot access developer/QA tools.

### 2. Player
An authenticated user with an active local nickname session.
*   **Explicit Permissions**:
    *   Full access to the `/play` screen.
    *   Ability to start, pause, resume, and restart the game.
    *   Ability to submit scores to the local Top 10 leaderboard.
    *   Full access to the `/settings` screen (theme, sound, notification preferences).
*   **Explicit Restrictions**:
    *   Cannot access developer-only cheat modes (invincibility, manual speed control, instant score boost).
    *   Cannot submit scores with modified game tick rates.

### 3. Developer (QA)
An elevated role for testing, debugging, and QA verification.
*   **Explicit Permissions**:
    *   All permissions of the `Player` role.
    *   Access to the hidden Developer Panel overlay on the `/play` screen.
    *   Ability to toggle **Invincibility** (disables wall and self-collision checks).
    *   Ability to manually adjust game speed (tick rate from 50ms to 500ms) mid-game.
    *   Ability to trigger an **Instant Score Boost** (+10 points per click).
    *   Ability to clear the local leaderboard via a single-click button in Settings.
*   **Explicit Restrictions**:
    *   **Strict Restriction**: Any score achieved while Invincibility or Score Boost is active, or if the speed was manually modified, is flagged as `is_cheat: true` and is strictly barred from being written to the Top 10 leaderboard.

---

## Auth Flows

### 1. Sign-Up (First-Time Nickname Entry)
*   **Screen**: `/` (Welcome Screen)
*   **User Action**: User enters a nickname into the text input and clicks "Let's Play".
*   **API/State Call**: `AuthService.createSession(nickname)`
*   **State Change**:
    1. Validate nickname (length 1–15, no profanity filter applied locally but sanitized of HTML/script tags).
    2. Write `{ nickname: "Rahul", role: "player", createdAt: "2026-06-23T10:00:00Z" }` to `LocalStorage` under `snake_game_session`.
    3. Update React context `useAuth` state.
    4. Redirect user to `/play`.

### 2. Sign-In (Session Auto-Restore)
*   **Screen**: App Initialization (Any route)
*   **User Action**: User loads or refreshes the web app.
*   **API/State Call**: `AuthService.restoreSession()`
*   **State Change**:
    1. Read `snake_game_session` from `LocalStorage`.
    2. Read `snake_game_dev_mode` from `SessionStorage`.
    3. If session exists, populate `useAuth` context with `nickname` and `role` (elevated to `developer` if session storage flag is active).
    4. If no session exists and user is on a protected route (e.g., `/play`), trigger redirect to `/`.

### 3. Developer Mode Activation (Role Elevation)
*   **Screen**: `/settings` or `/play`
*   **User Action**: User enters the passcode `SNAKEDEV2026` in the passcode field on the Settings screen, or inputs the Konami Code sequence.
*   **API/State Call**: `AuthService.elevateToDeveloper()`
*   **State Change**:
    1. Write `snake_game_dev_mode: "true"` to `SessionStorage`.
    2. Update `useAuth` context state: set `role` to `"developer"`.
    3. Trigger a success toast: "Developer Mode Activated! Cheats enabled."
    4. Render the hidden QA panel overlay on `/play`.

### 4. Account Deletion / Profile Reset
*   **Screen**: `/settings`
*   **User Action**: User clicks the "Reset Profile & Clear Data" button and confirms the browser alert.
*   **API/State Call**: `AuthService.clearAllData()`
*   **State Change**:
    1. Remove `snake_game_session` from `LocalStorage`.
    2. Remove `snake_game_dev_mode` from `SessionStorage`.
    3. Remove `snake_game_high_scores` from `LocalStorage`.
    4. Remove active game state `snake_game_state` from `LocalStorage`.
    5. Reset `useAuth` state to default (Guest).
    6. Redirect to `/` with a toast notification: "All local data cleared."

### 5. Forced Sign-Out (Session Revocation)
*   **Screen**: Any
*   **Trigger**: Triggered automatically if `AuthService` detects a corrupted or malformed JSON payload in `LocalStorage`.
*   **API/State Call**: `AuthService.forceLogout()`
*   **State Change**:
    1. Clear `snake_game_session`.
    2. Reset React auth state.
    3. Redirect to `/` with an error toast: "Session error. Please enter your nickname again."

---

## Token & Session Lifecycle

Since this is a client-side application, session management is handled locally without JWTs or server-side cookies. However, to prepare for a future backend migration, the session lifecycle mimics token-based access.

| Session Attribute | Storage Location | Expiry Duration | Rotation / Refresh Strategy | Revocation Mechanism |
| :--- | :--- | :--- | :--- | :--- |
| **Player Session** (`snake_game_session`) | `LocalStorage` | Infinite (Persistent) | None. Re-validated on app mount against schema rules. | Manual clear via Settings or calling `AuthService.clearAllData()`. |
| **Developer Session** (`snake_game_dev_mode`) | `SessionStorage` | Session-bound (Expires when browser tab is closed) | None. Must be re-entered via passcode or Konami code in a new tab. | Manual toggle off in Developer Panel or closing the tab. |
| **Active Game State** (`snake_game_state`) | `LocalStorage` | Cleared on Game Over | Updated every game tick (100–150ms) to allow recovery on crash/refresh. | Cleared automatically when collision occurs or "Restart" is clicked. |

---

## Route Guards

The application uses React Router 6.x to enforce access control. Protected routes are wrapped in a `<RouteGuard>` component.

| Route/Screen | Required Role/Permission | Redirect If Failed | Behavior / UX |
| :--- | :--- | :--- | :--- |
| `/` | None (Public) | `/play` (If already signed in) | Welcome screen. Prevents signed-in players from needing to re-enter their name. |
| `/play` | `Player` or `Developer` | `/` | Core game screen. Redirects to welcome screen if no nickname is set. |
| `/leaderboard` | None (Public) | None | Displays the Top 10 local high scores. Accessible to everyone. |
| `/settings` | None (Public) | None | Displays game settings. Developer passcode input is visible here. |

---

## Third-Party Auth

No third-party OAuth providers (Google, GitHub, etc.) are used in v1. The architecture is designed to support them in the future by replacing `AuthService` methods with OAuth SDK calls.

*   **OAuth Providers**: None.
*   **Scopes Requested**: N/A.
*   **Data Retrieved**: N/A.
*   **Storage Decisions**: N/A.

---

## Security Rules

To maintain fair play on the local device and protect the integrity of the high-score system, the following client-side security policies are enforced:

### 1. Rate Limiting (Local Storage Writes)
*   **Policy**: To prevent disk-write abuse and UI blocking, writes to `LocalStorage` are strictly throttled.
*   **Implementation**:
    *   Active game state persistence is debounced or limited to a maximum of 1 write per 500ms during active gameplay.
    *   Leaderboard writes are executed exactly once per game session (triggered only on Game Over).

### 2. High-Score Tampering Prevention (Anti-Cheat)
*   **Cryptographic Signature**: To prevent users from opening the browser console and executing `localStorage.setItem('snake_game_high_scores', ...)` with arbitrary values, each score entry is saved with a verification hash.
*   **Algorithm**: SHA-256 HMAC (implemented via a lightweight client-side utility using a static local salt).
*   **Schema**:
    ```json
    {
      "name": "Rahul",
      "score": 42,
      "timestamp": "2026-06-23T10:00:00Z",
      "signature": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    }
    ```
*   **Verification**: On loading the leaderboard, `LeaderboardService` recalculates the hash for each score. Any score with a mismatched or missing signature is silently discarded from the UI render list to maintain leaderboard integrity.

### 3. Developer Mode Guardrails
*   **No Cheat Persistence**: The `is_cheat` flag is set on the active game state the moment any developer cheat (Invincibility, Speed Override, Score Boost) is toggled.
*   **Score Disqualification**: The `LeaderboardService.submitScore()` method explicitly rejects any payload where `is_cheat === true`.

### 4. Audit Log Events
For debugging and security auditing, critical state changes are logged to the browser console in development and QA environments:
*   `AUTH_SESSION_CREATED`: Triggered when a new nickname is registered.
*   `AUTH_DEV_MODE_ENABLED`: Triggered when developer mode is successfully unlocked.
*   `SECURITY_SIGNATURE_MISMATCH`: Triggered when a tampered score is detected in LocalStorage.
*   `GAME_CHEAT_DETECTED`: Triggered when a cheat is activated during active gameplay.

---

## Files To Create/Edit

To implement this identity and access specification, the following files must be created or modified:

### 1. `src/services/AuthService.ts`
*   **Purpose**: Manages player and developer session lifecycles, handles passcode validation, Konami code detection hooks, and storage operations for `snake_game_session` and `snake_game_dev_mode`.
*   **Why Needed**: Centralizes all identity logic, separating UI state from storage mechanics.

### 2. `src/services/LeaderboardService.ts`
*   **Purpose**: Handles reading, writing, and validating the Top 10 high scores. Implements the SHA-256 HMAC signature verification to prevent manual LocalStorage editing.
*   **Why Needed**: Ensures score integrity and provides the clean abstraction layer required to swap LocalStorage with a remote database API in the future.

### 3. `src/components/RouteGuard.tsx`
*   **Purpose**: A React Router wrapper component that checks the current user session and redirects unauthorized users to the appropriate screens.
*   **Why Needed**: Enforces the access boundaries specified in the Route Guards table.

### 4. `src/hooks/useAuth.ts`
*   **Purpose**: Custom React hook and context provider (`AuthProvider`) to expose the current active session (`nickname`, `role`, `isAuthenticated`) to the entire React component tree.
*   **Why Needed**: Enables reactive UI updates (e.g., displaying the active nickname in the header, rendering the developer panel overlay).

### 5. `src/components/DevPanel.tsx`
*   **Purpose**: A hidden overlay UI component rendered only when the active role is `developer`. Provides buttons and sliders to toggle invincibility, adjust speed, and boost score.
*   **Why Needed**: Fulfills the QA and testing requirements without exposing cheat controls to standard players.
```