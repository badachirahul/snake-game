## Screen Inventory

| Screen Number | Route Path | Screen Name | Purpose (one sentence) |
| :--- | :--- | :--- | :--- |
| SCR-001 | `/welcome` | Welcome & Nickname Setup | Allows first-time players to enter their nickname to initialize their local session. |
| SCR-002 | `/` | Main Menu | Serves as the central hub for navigating to the game, leaderboard, and settings. |
| SCR-003 | `/play/:mode` | Game Board | Hosts the active 20x20 Snake gameplay grid, swipe zones, pause overlay, and game-over state. |
| SCR-004 | `/leaderboard` | Leaderboard | Displays the top 10 local high scores with player names, scores, and timestamps. |
| SCR-005 | `/settings` | Settings | Provides configurations for audio, visual themes, swipe sensitivity, and entry to developer mode. |
| SCR-006 | `/settings/developer` | Developer Console | Allows QA and developers to toggle invincibility, adjust speed overrides, and trigger instant score boosts. |

---

## Route Tree

The routing architecture is built using React Router v6/v7 nested routes. It features a root layout that handles global states (theme, audio, session restoration) and nested layouts that enforce route guards.

```text
<RootLayout> (App-wide wrapper for Theme, Sound, and Session Context)
  ├── <WelcomeGuard> (Redirects to "/" if nickname already exists)
  │     └── SCR-001: /welcome (Stack Screen)
  │
  └── <NicknameGuard> (Redirects to "/welcome" if nickname is missing)
        ├── SCR-002: / (Stack Screen - Main Menu)
        ├── SCR-003: /play/:mode (Stack Screen - Game Board)
        ├── SCR-004: /leaderboard (Stack Screen - Leaderboard)
        ├── SCR-005: /settings (Stack Screen - Settings)
        │     └── <DevModeGuard> (Redirects to "/settings" if dev mode passcode is not verified)
        │           └── SCR-006: /settings/developer (Modal Stack Screen - Developer Console)
```

---

## Dynamic Params

| Route | Param Name | Type | Validation Rule | Example Value |
| :--- | :--- | :--- | :--- | :--- |
| `/play/:mode` | `mode` | `string` | Must be one of: `classic`, `obstacles`, or `speedrun`. Defaults to `classic` if omitted or invalid. | `classic` |

*Assumption: While v1 strictly implements a 20x20 flat grid, the `:mode` parameter is introduced to future-proof the routing architecture for obstacle maps and speedrun modes.*

---

## Route Guards

| Route | Guard Type | Required Condition | Redirect Target If Failed |
| :--- | :--- | :--- | :--- |
| `/welcome` | `auth` (Session) | `LocalStorage.getItem('snake_game_session')` must be `null` or undefined. Prevents registered users from re-triggering welcome flow. | `/` (Main Menu) |
| `/` | `auth` (Session) | `LocalStorage.getItem('snake_game_session')` must contain a valid nickname string. | `/welcome` |
| `/play/:mode` | `auth` (Session) | `LocalStorage.getItem('snake_game_session')` must contain a valid nickname string. | `/welcome` |
| `/leaderboard` | `auth` (Session) | `LocalStorage.getItem('snake_game_session')` must contain a valid nickname string. | `/welcome` |
| `/settings` | `auth` (Session) | `LocalStorage.getItem('snake_game_session')` must contain a valid nickname string. | `/welcome` |
| `/settings/developer` | `role` (QA/Dev) | `SessionStorage.getItem('snake_game_dev_mode')` must equal `"true"`. | `/settings` |

---

## Navigation Patterns

### Stack Navigation
*   **When to use**: Navigating between the main functional areas of the application (e.g., moving from Main Menu to Settings, or returning from the Leaderboard).
*   **When not to use**: During active gameplay. Active gameplay should lock navigation to prevent accidental state loss, requiring the user to explicitly pause or exit.
*   **Screens**: Applies to `/` (Main Menu), `/play/:mode` (Game Board), `/leaderboard` (Leaderboard), and `/settings` (Settings).

### Modal Overlays
*   **When to use**: To present temporary, high-focus interfaces that do not warrant a full URL change or route teardown, such as the Pause Menu, the Game Over Screen, or the Nickname Edit form.
*   **When not to use**: For primary application screens that require deep-linking or browser history support.
*   **Screens**: Rendered conditionally within `/play/:mode` (Pause Overlay, Game Over Overlay) and `/settings` (Developer Passcode Entry Modal).

### Tab / Drawer Navigation
*   **When to use**: *Not used in this application.*
*   **When not to use**: Avoided entirely to maintain an immersive, minimalist arcade aesthetic. Persistent navigation chrome (like sidebars or bottom tabs) distracts from the game board and reduces playable screen space on mobile viewports.

---

## Deep Links

All deep links are configured to resolve within the web application domain.

| Full URL Scheme | Route | Required Params | Optional Params | Fallback If Params Missing |
| :--- | :--- | :--- | :--- | :--- |
| `https://snake.play/` | `/` | None | None | Redirects to `/welcome` if nickname is not set. |
| `https://snake.play/welcome` | `/welcome` | None | None | Redirects to `/` if nickname is already set. |
| `https://snake.play/play/:mode` | `/play/:mode` | `mode` | None | Falls back to `/play/classic` if `:mode` is invalid. |
| `https://snake.play/leaderboard` | `/leaderboard` | None | None | Redirects to `/welcome` if nickname is not set. |
| `https://snake.play/settings` | `/settings` | None | None | Redirects to `/welcome` if nickname is not set. |
| `https://snake.play/settings/developer` | `/settings/developer` | None | None | Redirects to `/settings` if dev mode is not unlocked. |

---

## Transitions

To preserve the clean, minimalist flat design, visual transitions are kept quick and responsive to prevent perceived input lag.

| Navigation Action | Transition Type | Duration |
| :--- | :--- | :--- |
| Push (e.g., `/` to `/settings`) | Slide In From Right, Fade In | 200ms (ease-out) |
| Pop (e.g., `/settings` to `/`) | Slide Out To Right, Fade Out | 150ms (ease-in) |
| Game Start (e.g., `/` to `/play/classic`) | Scale Up & Fade In (Focus Transition) | 250ms (cubic-bezier) |
| Modal Open (e.g., Pause Overlay) | Scale Up (0.95 to 1.0) & Backdrop Fade In | 150ms (ease-out) |
| Modal Close (e.g., Resume Game) | Scale Down (1.0 to 0.95) & Backdrop Fade Out | 100ms (ease-in) |

---

## Files To Create/Edit

To implement this routing and navigation specification, the following files must be created or modified:

### 1. `src/routes/AppRoutes.tsx`
*   **Purpose**: Defines the React Router browser router configuration, nesting structure, layouts, and route guards.
*   **Why it's needed**: It acts as the single source of truth for client-side routing, linking URLs to their respective page components.

### 2. `src/routes/guards/NicknameGuard.tsx`
*   **Purpose**: A Route Guard component that checks `LocalStorage` for the presence of `snake_game_session`.
*   **Why it's needed**: Prevents anonymous users from accessing the game, leaderboard, or settings without first setting up a nickname.

### 3. `src/routes/guards/WelcomeGuard.tsx`
*   **Purpose**: A Route Guard component that checks if a nickname session already exists.
*   **Why it's needed**: Prevents players who have already set up their profile from accessing the welcome screen again unless they explicitly clear their session.

### 4. `src/routes/guards/DevModeGuard.tsx`
*   **Purpose**: A Route Guard component that checks `SessionStorage` for `snake_game_dev_mode: "true"`.
*   **Why it's needed**: Restricts access to the Developer Console (`/settings/developer`), protecting the integrity of the game's QA tools.

### 5. `src/layouts/RootLayout.tsx`
*   **Purpose**: Provides the global application shell, wrapping all routes in the Theme Provider, Audio Provider (Howler.js), and Session Provider.
*   **Why it's needed**: Ensures persistent states like dark/light theme, sound volume, and active user sessions are preserved during route transitions.

### 6. `src/pages/WelcomePage.tsx`
*   **Purpose**: Implements the SCR-001 screen, rendering the nickname input form.
*   **Why it's needed**: Collects and validates the player's name before initializing the local session.

### 7. `src/pages/MainMenuPage.tsx`
*   **Purpose**: Implements the SCR-002 screen, offering clean, keyboard-navigable buttons to start playing, view high scores, or configure settings.
*   **Why it's needed**: Acts as the primary navigation hub for the application.

### 8. `src/pages/GamePage.tsx`
*   **Purpose**: Implements the SCR-003 screen, housing the core 20x20 grid, swipe zones (via `react-swipeable`), pause menu, and game-over state.
*   **Why it's needed**: The primary gameplay engine wrapper, handling game loop ticks, input buffering, and mid-game state persistence.

### 9. `src/pages/LeaderboardPage.tsx`
*   **Purpose**: Implements the SCR-004 screen, querying and rendering the Top 10 high scores from the local storage database.
*   **Why it's needed**: Provides players with visual feedback on their historical performance and local rankings.

### 10. `src/pages/SettingsPage.tsx`
*   **Purpose**: Implements the SCR-005 screen, housing controls for sound effects, visual themes, swipe sensitivity, and the secret passcode inputs.
*   **Why it's needed**: Allows players to customize their gameplay experience and unlock developer features.

### 11. `src/pages/DevConsolePage.tsx`
*   **Purpose**: Implements the SCR-006 screen, containing cheat toggles and state overrides.
*   **Why it's needed**: Enables rapid QA testing, allowing developers to verify collision detection, speed scaling, and high-score persistence without playing full games.