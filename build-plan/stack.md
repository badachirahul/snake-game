```markdown
## Platform
Target platform(s) (web, iOS, Android, desktop, etc.) with OS and version targets.

- **Web Browsers**: Modern evergreen browsers (Chrome 110+, Safari 15+, Firefox 110+, Edge 110+).
- **Mobile Browsers**: iOS Safari (iOS 15+), Android Chrome (Android 10+) via responsive touch and swipe interfaces.

## Frontend
Framework, language, key libraries, and their pinned major versions.

- **Framework**: React 19.x (`react@19.0.0`, `react-dom@19.0.0`)
- **Build Tool**: Vite 6.x (`vite@6.0.x`)
- **Language**: TypeScript 5.x (`typescript@5.7.x`)
- **Styling**: Tailwind CSS 3.4.x (`tailwindcss@3.4.x`)
- **Routing**: React Router 6.x (`react-router-dom@6.28.x`)
- **Gesture Handling**: react-swipeable 7.x (`react-swipeable@7.0.x`)
- **Audio Management**: Howler.js 2.2.x (`howler@2.2.x`)
- **Icons**: Lucide React 0.468.x (`lucide-react@0.468.x`)
- **Effects**: canvas-confetti 1.9.x (`canvas-confetti@1.9.x`)

## Backend
Runtime, framework, language, and key libraries.

None — client-only app. The application runs entirely in the user's browser, utilizing LocalStorage for data persistence and state recovery.

## Database / Storage
Primary database, secondary storage, caching layer, and client-side storage strategy. One entry per layer.

- **Primary Database**: LocalStorage (browser-native key-value store).
- **Secondary Storage**: N/A — client-only app.
- **Caching Layer**: Standard browser HTTP caching for bundled static assets (JS, CSS, WebP, MP3).
- **Client-Side Storage Strategy**:
  - `snake_leaderboard`: JSON array containing the top 10 scores:
    ```json
    [
      {
        "name": "Rahul",
        "score": 42,
        "timestamp": "2026-06-23T10:00:00Z"
      }
    ]
    ```
  - `snake_active_game`: JSON object containing the active game state (snake coordinates, current direction, current score, food coordinates, speed, and status) to allow mid-game recovery on browser refresh.
  - `snake_settings`: JSON object containing user preferences (theme: 'light' | 'dark' | 'system', volume: number, notificationsEnabled: boolean, difficulty: 'easy' | 'medium' | 'hard').

## Authentication
Auth provider or strategy. Write "None — no-auth app" with a rationale if unauthenticated.

None — no-auth app.
- **Rationale**: This is a casual, local-first browser game. To lower friction and support offline play, users enter a local nickname before starting, which is saved directly to LocalStorage alongside their high scores. No remote user accounts or authentication are required for v1.

## External Services
Every third-party API, SDK, and service the product depends on, with a one-line purpose for each.

- **Vercel**: Hosting platform for static frontend assets with automated deployment.
- **GitHub Actions**: CI/CD runner for executing Vitest unit tests, Playwright E2E tests, and triggering Vercel deployments.

## Build & Tooling
Bundler, package manager, test runner, linter, formatter, and CI/CD pipeline.

- **Bundler**: Vite 6.x
- **Package Manager**: npm 10.x
- **Test Runner (Unit/Integration)**: Vitest 2.x
- **Test Runner (E2E)**: Playwright 1.x
- **Linter**: ESLint 9.x
- **Formatter**: Prettier 3.x
- **CI/CD Pipeline**: GitHub Actions workflow (`.github/workflows/ci.yml`) triggering on pull requests and merges to `main` to run tests and deploy to Vercel.

## Banned Patterns
An explicit list of approaches, libraries, or patterns that must NOT be used in this codebase. For each: the pattern and a one-line reason specific to this product.

- **React State for Game Loop Ticks**: Do not use standard React state (`useState`) to update snake coordinates on every 100ms game loop tick.
  - *Reason*: It causes excessive re-renders of the entire component tree, degrading performance below 60 FPS on mobile devices.
- **Unbuffered Keyboard Input**: Do not change the snake's direction immediately on keyboard events without validation.
  - *Reason*: Rapidly pressing two keys (e.g., Down then Left) within a single game tick allows the snake to collide with its own neck (self-collision bug).
- **Direct Window Event Listeners without Cleanup**: Do not attach `keydown` or `resize` event listeners globally without returning a cleanup function in `useEffect`.
  - *Reason*: This causes memory leaks and duplicate event handlers during route transitions between `/play`, `/leaderboard`, and `/settings`.
- **Hardcoded Grid Dimensions in Game Logic**: Do not hardcode the 20x20 dimensions in the collision or movement algorithms.
  - *Reason*: The architecture must allow future customization of board sizes and obstacle placement without rewriting the core physics engine.
- **Inline Style Calculations for Grid Cells**: Do not use inline styles (e.g., `style={{ top: y * 20, left: x * 20 }}`) for rendering cells.
  - *Reason*: This bypasses Tailwind's utility class optimizations and degrades rendering performance.

## Decision Log
For every non-obvious choice, one bullet explaining why it was chosen over the nearest alternative.

- **React 19 + Mutable Refs over Zustand for Game Engine**: Chosen to isolate high-frequency state updates (100ms ticks) from React's render cycle. While Zustand is excellent for global state, managing the game loop inside a React-managed state causes unnecessary rendering overhead. Refs guarantee deterministic, lag-free physics updates.
- **Howler.js over Native Web Audio API**: Chosen because Howler.js handles cross-browser audio codec quirks, automatic unlocking of audio contexts on mobile touch events, and volume fading out-of-the-box, saving significant development time.
- **react-swipeable over Custom Touch Event Listeners**: Chosen to handle mobile gestures reliably. Custom touch event listeners require complex math to calculate delta thresholds, handle multi-touch cancellation, and prevent default scrolling behaviors across different mobile browsers. `react-swipeable` abstracts this safely.
- **LeaderboardService Interface over Direct LocalStorage Calls**: Chosen to decouple the UI from the storage engine. By wrapping storage in a service interface, we can seamlessly swap LocalStorage with a PostgreSQL or Firebase API in v2 without modifying the frontend views.
- **React Router over Conditional View Rendering**: Chosen to support standard browser navigation (back button, bookmarking settings/leaderboard) and clean architectural separation between `/play`, `/leaderboard`, and `/settings`.

## Files To Create/Edit
Exact project paths and why each file is needed.

### Infrastructure & Configuration
- `package.json`: Project dependencies, scripts for Vitest, Playwright, and Vite build commands.
- `tsconfig.json`: TypeScript compiler configuration for React 19 and Vite.
- `vite.config.ts`: Vite configuration with Vitest test setup.
- `vitest.config.ts`: Dedicated Vitest configuration.
- `playwright.config.ts`: Playwright E2E configuration for gameplay testing.
- `tailwind.config.js`: Tailwind configuration for custom colors, grid layouts, and dark mode strategy.
- `.github/workflows/ci.yml`: GitHub Actions pipeline for automated linting, testing, and deployment.

### Core Architecture & Services
- `src/types/game.ts`: TypeScript interfaces for coordinates, directions, game status, settings, and leaderboard entries.
- `src/services/LeaderboardService.ts`: Interface and LocalStorage implementation for saving/retrieving top 10 high scores.
- `src/services/AudioService.ts`: Howler.js wrapper to manage sound effects (eat, crash, button click, achievement) with mute/unmute support.
- `src/hooks/useGameLoop.ts`: Custom hook managing the high-performance game loop, input queue buffering, collision detection, and speed scaling.

### UI Components & Layouts
- `src/components/GameBoard.tsx`: CSS Grid-based game board rendering the snake, food, obstacles, and active visual swipe feedback.
- `src/components/CheatMenu.tsx`: Hidden developer-only panel for invincibility, speed control, and instant score boosts.
- `src/components/ToastNotification.tsx`: Accessible (aria-live) notification banner for "New High Score!" and achievement toasts.
- `src/pages/PlayPage.tsx`: Main gameplay view containing the board, score display, pause overlay, and game over screen with nickname entry.
- `src/pages/LeaderboardPage.tsx`: View displaying the Top 10 local leaderboard with timestamps and search/filter.
- `src/pages/SettingsPage.tsx`: View for configuring themes, sound volume, difficulty levels, and clear-data options.
- `src/App.tsx`: App layout, theme provider integration, and React Router route definitions.
- `src/main.tsx`: React 19 entry point.
- `src/index.css`: Tailwind CSS imports and custom base styles for the minimalist theme.

### Testing

Suite
- `tests/game.test.ts`: Vitest unit tests for collision detection, coordinate math, and speed scaling.
- `tests/e2e/gameplay.spec.ts`: Playwright E2E tests simulating game start, movement, scoring, and high score saving.
```