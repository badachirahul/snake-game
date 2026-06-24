# Master Reference File: Snake Game Build Plan

## Product Brief
A modern, responsive, browser-based Snake game inspired by the classic Nokia Snake, built with React 19, Vite, Tailwind CSS, and TypeScript. The application modernizes the retro arcade experience with a clean minimalist design, progressive speed scaling, mobile-friendly swipe gestures, local leaderboard persistence, and robust game state recovery, while ensuring high performance and zero input-latency bugs.

## Goals
*

**Performance:** Maintain a consistent 60 FPS UI rendering rate and a lag-free 100–150ms game loop tick rate on both desktop and mobile browsers.
*

**Input Reliability:** Ensure zero self-collision bugs caused by rapid double-keypresses by implementing an input queue buffer that processes exactly one direction change per game tick.
*

**Data Persistence:** Persist and restore the active game state (coordinates, direction, current score) across browser refreshes, and maintain a Top 10 local leaderboard with player names, scores, and ISO timestamps.
*

**Engagement:** Achieve an average play session duration of > 3 minutes through progressive speed scaling that increases game velocity dynamically as the player's score rises.
*

**Accessibility:** Achieve WCAG 2.1 AA compliance by supporting full keyboard navigation, high-contrast themes, and screen-reader announcements for "Game Over" and "New High Score" events.

## Non-Goals
*

**Multiplayer Matchmaking:** Real-time head-to-head multiplayer or online lobby systems are out of scope; gameplay is strictly single-player.
*

**Custom Map Obstacles:** Alternative board layouts, internal walls, or maze obstacles are excluded from v1, which strictly features a 20x20 flat grid.
*

**Global Leaderboard Backend:** Dedicated database hosting or remote API integrations for global high scores are out of scope for v1, though an abstraction layer must be built to support this in the future.
*   **PWA / Offline Installation:** Offline capability via Service Workers is excluded; standard browser caching is sufficient.
*

**Deep Linking:** Sharing URLs that pre-load specific game speeds, active states, or custom themes is out of scope.

## Source Notes
*

**State Management Strategy:** To prevent React 19 re-render overhead from lagging the game loop, the core coordinates of the snake and food are managed using mutable React `useRef` hooks, while UI elements (score, game status, settings) leverage standard React `useState`.
*

**Input Queue Assumption:** We assume players may press two arrow keys (e.g., Down then Right) within a single 100ms tick. The input queue will buffer these inputs and apply only the first valid direction change per tick to prevent the snake from folding back into itself.
*

**Sound Assets:** Audio feedback (eat, crash, button click, achievement) will be loaded locally via the Vite asset pipeline and managed using `Howler.js` to avoid latency issues common with the native HTML5 Audio element.
*

**System Preference Theme:** The app defaults to the user's system preference (`prefers-color-scheme`) but provides a manual toggle that overrides and persists the choice in LocalStorage.

## Monetization Summary
Not defined for this version — revisit before v2 planning.

## Related File Index

| File | Purpose |
| :--- | :--- |
| `stack.md` | Details the exact versions of React 19, Vite, Tailwind CSS, TypeScript, Howler.js, and react-swipeable used. |
| `architecture.md` | Maps out the decoupling of the core game loop, the rendering engine, and the UI state machine to allow future A* pathfinding autopilot integration. |
| `design.md` | Defines the minimalist flat design system, Tailwind color palettes for light/dark modes, and visual feedback for invisible mobile swipe zones. |
| `schema.md` | Specifies the JSON structures for the Top 10 leaderboard, active game state recovery, and user settings stored in LocalStorage. |
| `auth.md` | Outlines the anonymous profile creation flow where players enter a nickname before starting their first game. |
| `routes.md` | Defines the React Router configuration mapping `/`, `/play`, `/leaderboard`, and `/settings` with transition animations. |
| `components.md` | Specifies the React component hierarchy including the CSS Grid Board, Scoreboard, Pause Overlay, and Leaderboard Table. |
| `flows.md` | Visualizes the step-by-step state transitions between Game Start, Active Play, Paused, Game Over, and Leaderboard Entry. |
| `api.md` | Defines the `LeaderboardService` interface, abstracting LocalStorage operations to allow seamless replacement with a backend API in v2. |
| `state.md` | Details the synchronization between mutable game-loop refs, React state updates, and LocalStorage persistence. |
| `env.md` | Declares the client-side environment variables required for build environments and future API endpoints. |
| `testing.md` | Outlines Vitest unit tests for grid math/collision detection and Playwright E2E tests for gameplay simulation. |
| `errors.md` | Details the error boundaries and fallback UI for corrupted LocalStorage data or audio loading failures. |
| `i18n.md` | Configures the application for strict English-only localization with structured key-value pairs for future translation readiness. |
| `notifications.md` | Specifies the toast notification system for "New High Score!", "Achievement Unlocked!", and "Game Saved!" with mute controls. |
| `prompts.md` | Contains system prompts for testing edge cases, generating mock leaderboard data, and verifying grid boundary math. |
| `tasks.md` | Provides a prioritized, step-by-step development checklist spanning the 7-day timeline for a single developer. |

## Files To Create/Edit

### Infrastructure & Configuration
*   `package.json` & `vite.config.ts`: Configure React 19, Tailwind CSS v4, TypeScript paths, and bundle optimization.
*   `tailwind.config.js`: Define the minimalist flat design color palette, custom transitions, and dark mode class strategy.
*   `src/main.tsx` & `src/index.css`: Application entry points, global styles, and Tailwind directives.

### Routing & Layouts
*   `src/routes/AppRoutes.tsx`: Sets up React Router for `/` (Home/Nickname), `/play` (Game Board), `/leaderboard` (Top 10), and `/settings` (Theme/Mute).
*   `src/components/Layout.tsx`: Common shell providing the navigation header, accessibility skip links, and light/dark mode theme wrapper.

### Core Game Engine
*   `src/hooks/useGameLoop.ts`: Custom hook managing the `requestAnimationFrame` or `setInterval` game loop, handling coordinate updates, speed scaling, and input queue processing.
*   `src/utils/gridMath.ts`: Pure functions for calculating random food placement (excluding snake body coordinates), self-intersection, and wall collisions on a 20x20 grid.
*   `src/services/LeaderboardService.ts`: Interface and LocalStorage implementation for reading, writing, and sorting high scores.
*   `src/services/AudioService.ts`: Howler.js wrapper managing sound effects, pre-loading assets, and handling global mute states.

### UI Components
*   `src/components/GameBoard.tsx`: Renders the 20x20 board using CSS Grid, rendering snake segments with subtle rounded corners and food with a pulsing animation.
*   `src/components/SwipeController.tsx`: Integrates `react-swipeable` to capture invisible full-screen gestures and dispatch direction changes.
*   `src/components/DevConsole.tsx`: Hidden developer overlay for toggling invincibility, adjusting tick speed, and instantly boosting scores.
*   `src/components/ToastNotification.tsx`: Accessible toast container for displaying game achievements and high score alerts.

### State & Storage
*   `src/hooks/useLocalStorage.ts`: Type-safe hook for syncing game settings, theme preferences, and active game state.
*   `src/context/GameContext.tsx`: React Context providing global UI state, theme configuration, and audio settings to all views.