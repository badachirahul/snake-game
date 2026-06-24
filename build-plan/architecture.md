# Architecture Blueprint: Snake Game

This document outlines the architectural patterns, folder structure, module boundaries, naming conventions, and extension rules for the React 19 / Vite / Tailwind CSS / TypeScript Snake Game.

---

## Folder Structure

```text
snake-game/
├── .github/

# CI/CD workflows
│   └── workflows/
│       └── ci-cd.yml

# GitHub Actions pipeline for testing and Vercel deployment
├── public/

# Static assets served directly
│   ├── favicon.ico

# App icon
│   └── manifest.json

# Web app manifest for basic metadata
├── src/
│   ├── assets/

# Bundled assets (processed by Vite)
│   │   ├── fonts/

# Custom retro/modern web fonts
│   │   └── sounds/

# Game sound effects (eat, crash, level-up, click)
│   ├── components/

# Global, highly reusable UI components (built from scratch)
│   │   ├── ui/

# Atomic UI primitives
│   │   │   ├── button.tsx

# Accessible button component with focus states
│   │   │   ├── card.tsx

# Content container component
│   │   │   ├── dialog.tsx

# Accessible modal dialog with focus trapping
│   │   │   └── input.tsx

# Standard text input with validation styles
│   │   ├── aria-announcer.tsx

# Live region for screen-reader announcements (WCAG 2.1 AA)
│   │   └── layout.tsx

# Main layout wrapper with header, footer, and theme provider
│   ├── context/

# Global React contexts
│   │   ├── audio-context.tsx

# Audio settings and sound triggers via Howler.js
│   │   └── theme-context.tsx

# Dark/light theme state with system preference detection
│   ├── features/

# Domain-driven feature modules
│   │   ├── game/

# Core Snake game engine and UI
│   │   │   ├── components/

# Game-specific components
│   │   │   │   ├── game-board.tsx

# CSS Grid 20x20 rendering area
│   │   │   │   ├── game-controls.tsx

# Invisible swipe zones and touch overlay
│   │   │   │   └── game-overlay.tsx

# Pause, game-over, and countdown screens
│   │   │   ├── hooks/

# Game loop and engine hooks
│   │   │   │   ├── use-game-engine.ts

# Main game loop, coordinate math, and collision detection
│   │   │   │   └── use-swipe-controls.ts

# Swipe gesture mapping via react-swipeable
│   │   │   ├── utils/

# Pure game mechanics math
│   │   │   │   ├── collision.ts

# Wall and self-intersection checks
│   │   │   │   ├── coordinate.ts

# Grid wrapping, random generation, and spawn logic
│   │   │   │   └── input-queue.ts

# Input buffer queue to prevent rapid double-tap bugs
│   │   │   └── types.ts

# Coordinate, Direction, and GameStatus definitions
│   │   ├── leaderboard/

# Score tracking and persistence
│   │   │   ├── components/
│   │   │   │   ├── leaderboard-table.tsx

# High scores table display
│   │   │   │   └── score-entry-form.tsx

# Name entry form on new high score
│   │   │   └── types.ts

# LeaderboardEntry structure
│   │   └── settings/

# User configuration and cheat codes
│   │       ├── components/
│   │       │   ├── cheat-panel.tsx

# Developer-only QA controls (invincibility, speed, score boost)
│   │       │   └── settings-form.tsx

# Volume, mute, notification, and grid size options
│   │       └── types.ts

# UserSettings

and CheatState definitions
│   ├── pages/

# Page-level components mapped to React Router routes
│   │   ├── home-page.tsx

# Welcome screen with name input and play trigger
│   │   ├── play-page.tsx

# Active gameplay screen with game board and stats
│   │   ├── leaderboard-page.tsx

# Top 10 high scores display screen
│   │   └── settings-page.tsx

# Game customization and developer cheat panel
│   ├── services/

# External system abstractions (API / Storage)
│   │   ├── leaderboard/
│   │   │   ├── index.ts

# Service locator / export
│   │   │   ├── interface.ts

# ILeaderboardService definition for future API swapping
│   │   │   └── local-storage.service.ts

# LocalStorage implementation of leaderboard
│   │   └── audio/
│   │       └── sound.service.ts

# Howler.js wrapper for sound loading and playback
│   ├── styles/

# Global styling configurations
│   │   └── index.css

# Tailwind imports and custom utilities
│   ├── types/

# Global cross-cutting TypeScript definitions
│   │   └── index.ts

# Shared types
│   ├── app.tsx

# Root application component with routing setup
│   ├── main.tsx

# React DOM entry point
│   └── routes.tsx

# Declarative route configurations
├── tests/

# E2E test suites
│   └── gameplay.spec.ts

# Playwright E2E gameplay simulation tests
├── index.html

# Vite entry HTML template
├── tailwind.config.js

# Tailwind CSS configuration
├── tsconfig.json

# TypeScript configuration
└── vite.config.ts

# Vite build configuration
```

---

## Module Boundaries

To maintain a clean separation of concerns and prevent circular dependency chains, the codebase enforces strict import boundaries.

```
       [ pages ]
          │
          ▼
    [ features ] ──► [ components/ui ]
          │
          ▼
    [ services ]
          │
          ▼
     [ context ]
```

### `features/game`
*

**What it owns:** Game loop execution, snake coordinate state, collision rules, input queues, and rendering of the game grid.
*

**What it exposes:** `GameBoard` component, `useGameEngine` hook, and game-specific types.
*

**What it must never import from:** `features/leaderboard` components, `features/settings` components, or any page-level components.

### `features/leaderboard`
*

**What it owns:** Leaderboard data formatting, name-entry forms, and local ranking tables.
*

**What it exposes:** `LeaderboardTable` component, `ScoreEntryForm` component, and the `LeaderboardEntry` type.
*

**What it must never import from:** `features/game` components or hooks.

### `features/settings`
*

**What it owns:** Theme toggling, volume levels, developer cheat configurations, and accessibility toggles.
*

**What it exposes:** `SettingsForm` component, `CheatPanel` component, and setting types.
*

**What it must never import from:** `features/game` or `features/leaderboard`.

### `services`
*

**What it owns:** Data persistence contracts and hardware/browser API integrations (e.g., LocalStorage, Web Audio API via Howler).
*

**What it exposes:** Stateless service classes and interfaces (`ILeaderboardService`, `SoundService`).
*

**What it must never import from:** React components, custom hooks, or feature modules. Services must remain pure TypeScript.

---

## Naming Conventions

To ensure absolute consistency, the following opinionated rules are enforced across the entire codebase.

| Artifact | Rule | Example |
| :--- | :--- | :--- |
| **Files** | kebab-case with descriptive suffixes | `game-board.tsx`, `use-game-loop.ts`, `collision.test.ts` |
| **Folders** | kebab-case | `game-board`, `local-storage` |
| **Components** | PascalCase, named after their file | `GameBoard`, `ScoreEntryForm` |
| **Functions** | camelCase, starting with a verb | `calculateNextPosition()`, `checkCollision()` |
| **Custom Hooks** | camelCase, prefixed with `use` | `useGameEngine()`, `useSwipeControls()` |
| **Types/Interfaces**| PascalCase, descriptive nouns | `Coordinate`, `ILeaderboardService` |
| **Constants** | UPPER_SNAKE_CASE | `GRID_SIZE`, `INITIAL_SPEED_MS` |
| **Enums** | PascalCase for name, UPPER_SNAKE_CASE for members | `Direction.UP`, `GameStatus.GAME_OVER` |
| **Test Files** | Match the file under test with `.test.` or `.spec.` | `collision.test.ts`, `gameplay.spec.ts` |

---

## Extension Rules

### Adding a New Screen
1.

**Create the Page Component:** Create a new file in `src/pages/` (e.g., `src/pages/about-page.tsx`) exporting a single PascalCase React component.
2.

**Declare the Route:** Open `src/routes.tsx` and add the new route definition mapping the URL path to the page component.
3.

**Update Navigation:** Add the link to the new page in `src/components/layout.tsx` (Header/Footer navigation) using React Router's `Link` component.

### Adding a New Reusable Component
1.

**Create Component File:** Create a new file in `src/components/ui/` using kebab-case (e.g., `src/components/ui/slider.tsx`).
2.

**Implement with Tailwind and Accessibility:** Build the component using Tailwind CSS. Ensure it supports keyboard focus, ARIA attributes, and accepts standard React props.
3.

**Export Component:** Export the component directly from its file. Avoid default exports to maintain clean, traceable imports.
4.

**Write Unit Test:** Create a corresponding test file (e.g., `src/components/ui/slider.test.tsx`) to verify rendering, user interaction, and accessibility attributes.

### Adding a New API Endpoint / Service Method
1.

**Update the Service Interface:** Open `src/services/leaderboard/interface.ts` and declare the new method signature (e.g., `clearLeaderboard(): Promise<void>`).
2.

**Implement in Current Service:** Implement this method in `src/services/leaderboard/local-storage.service.ts`.
3.

**Update Mock Services in Tests:** Ensure any mock implementations in tests are updated to satisfy the modified interface.
4.  *(Future Proofing)*: If swapping to a remote API, create `src/services/leaderboard/api.service.ts` implementing `ILeaderboardService` without modifying any React UI components.

### Adding a New Data Model
1.

**Define TypeScript Interface:** Create or update the type definitions in `src/types/index.ts` or the local feature's `types.ts` file (e.g., `export interface Obstacle { id: string; position: Coordinate; }`).
2.  **Add Validation/Parsing (If applicable):** Implement a pure parsing utility to validate raw data from LocalStorage or external APIs against the new interface structure.
3.

**Integrate with State:** Update the corresponding state hook or context to accommodate the new model structure.

---

## Key Patterns

### 1. Mutable Engine Ref Loop (Performance Pattern)
*

**Rationale:** To maintain a consistent 60 FPS rendering rate and prevent React re-render lag, the core game loop, current coordinates, and direction are managed in mutable React `useRef` hooks, while UI elements (score, game status) are synchronized to React state only when they change.

### 2. Input Queue Buffer (Reliability Pattern)
*

**Rationale:** To prevent self-collision bugs caused by pressing two arrow keys rapidly within a single game tick (e.g., pressing `Down` then `Left` while moving `Right`), an array-based queue buffers keystrokes and processes exactly one valid direction change per game tick.

### 3. Service Locator / Interface Abstraction (Scalability Pattern)
*

**Rationale:** Abstracting leaderboard operations behind an `ILeaderboardService` interface ensures the game can swap from LocalStorage to a remote PostgreSQL backend API in the future without touching a single line of React component code.

### 4. Feature-Sliced Organization (Cohesion Pattern)
*

**Rationale:** Organizing the codebase by domain features (`game`, `leaderboard`, `settings`) groups highly coupled UI, hooks, and utilities together, preventing spaghetti imports and easing future feature additions like custom levels or multiplayer.

### 5. Observer Pattern via Sound Service (Decoupling Pattern)
*

**Rationale:** The game engine triggers sound effects by emitting events or calling a decoupled `SoundService` rather than importing Howler directly into the physics loop, keeping game mechanics pure and testable.

### 6. A* Pathfinding Autopilot Scaffold (Extensibility Pattern)
*

**Rationale:** To accommodate future AI autopilot features, the game loop is structured to accept an optional `nextDirectionProvider(snake, food, grid)` callback, which defaults to the user input queue but can be easily swapped with an A* pathfinding class.

---

## Files To Create/Edit

This section outlines the exact files required to build the Snake Game according to this architecture.

### Infrastructure & Configuration

#### `vite.config.ts`
*

**Why:** Configures Vite, TypeScript paths, and bundles assets.
*

**Details:** Includes path aliases (`@/*` pointing to `src/*`) and configures Vitest for unit testing.

#### `tailwind.config.js`
*

**Why:** Configures the UI styling framework.
*

**Details:** Defines custom colors, dark/light theme classes, and grid extensions for the 20x20 game board.

#### `tsconfig.json`
*

**Why:** Configures TypeScript compiler settings.
*

**Details:** Enforces strict type checking, path mappings, and React 19 JSX transformations.

### Core Architecture & Services

#### `src/services/leaderboard/interface.ts`
*

**Why:** Defines the contract for high score storage.
*

**Details:** Declares methods like `getTopScores()`, `saveScore(entry: LeaderboardEntry)`, and `clearScores()`.

#### `src/services/leaderboard/local-storage.service.ts`
*

**Why:** Implements the leaderboard contract using browser LocalStorage.
*

**Details:** Manages a Top 10 list, sorting entries by score descending, and serializing/deserializing with timestamps.

#### `src/services/audio/sound.service.ts`
*

**Why:** Manages game audio playback.
*

**Details:** Wraps Howler.js to preload sound assets and handle play, pause, mute, and volume adjustments.

### Core Game Engine

#### `src/features/game/types.ts`
*

**Why:** Defines the core mathematical types of the game.
*

**Details:** Declares `Coordinate { x: number; y: number }`, `Direction` enum (UP, DOWN, LEFT, RIGHT), and `GameStatus` enum (IDLE, COUNTDOWN, PLAYING, PAUSED, GAME_OVER).

#### `src/features/game/utils/input-queue.ts`
*

**Why:** Prevents self-collision bugs.
*

**Details:** Implements a queue that accepts keyboard inputs and returns the next valid direction change relative to the current heading.

#### `src/features/game/utils/collision.ts`
*

**Why:** Pure functions for physics checks.
*

**Details:** Detects boundary collisions (out of the 20x20 grid) and self-intersection (snake head hitting its own body).

#### `src/features/game/utils/coordinate.ts`
*

**Why:** Handles grid-based math.
*

**Details:** Spawns food at random coordinates that do not overlap with the snake's body coordinates.

#### `src/features/game/hooks/use-game-engine.ts`
*

**Why:** The heart of the game.
*

**Details:** Manages the game tick loop using `requestAnimationFrame` or a highly accurate `setInterval` ref. Handles speed scaling, score calculation, state persistence, and invokes the `SoundService` on collisions or eating.

#### `src/features/game/hooks/use-swipe-controls.ts`
*

**Why:** Mobile gesture support.
*

**Details:** Uses `react-swipeable` to capture swipe gestures and push them into the input queue.

### UI Components & Pages

#### `src/components/aria-announcer.tsx`
*

**Why:** Screen-reader accessibility (WCAG 2.1 AA).
*

**Details:** Uses an ARIA live region (`aria-live="assertive"`) to announce "Game Over", "New High Score", and "Game Paused".

#### `src/context/theme-context.tsx`
*

**Why:** Manages light/dark styling state.
*

**Details:** Detects system preference (`prefers-color-scheme`) and provides a toggle with LocalStorage persistence.

#### `src/features/game/components/game-board.tsx`
*

**Why:** Renders the 20x20 game grid.
*

**Details:** Uses CSS Grid to render the board. Cells are colored dynamically based on whether they contain the snake head, body segments, food, or obstacles.

#### `src/features/game/components/game-controls.tsx`
*

**Why:** Mobile interaction layer.
*

**Details:** Renders invisible swipe zones with subtle visual ripple effects when touched to provide tactile feedback.

#### `src/features/game/components/game-overlay.tsx`
*

**Why:** Heads-up display (HUD) and state screens.
*

**Details:** Overlays countdown timers, pause menus, and game-over screens directly on top of the game board.

#### `src/features/settings/components/cheat-panel.tsx`
*

**Why:** Facilitates QA testing and developer debugging.
*

**Details:** Provides toggle options for invincibility, custom game speed sliders, and an instant score booster button.

#### `src/pages/home-page.tsx`
*

**Why:** The landing screen.
*

**Details:** Prompts the user to enter their nickname before starting, and provides navigation to settings and leaderboards.

#### `src/pages/play-page.tsx`
*

**Why:** The primary gameplay screen.
*

**Details:** Mounts the `GameBoard`, handles pause/resume keyboard shortcuts, displays the current score, and links to the settings page.

#### `src/pages/leaderboard-page.tsx`
*

**Why:** High scores display.
*

**Details:** Pulls the Top 10 scores from the `LeaderboardService` and displays them in a clean, responsive table.

#### `src/pages/settings-page.tsx`
*

**Why:** Configuration panel.
*

**Details:** Hosts the `SettingsForm` and the developer `CheatPanel`.

#### `src/routes.tsx`
*

**Why:** Client-side routing.
*

**Details:** Defines React Router paths (`/`, `/play`, `/leaderboard`, `/settings`) mapping to their respective page components.

#### `src/app.tsx`
*

**Why:** App wrapper.
*

**Details:** Wraps the application in the `ThemeProvider`, `AudioProvider`, and sets up the router.

#### `tests/gameplay.spec.ts`
*

**Why:** End-to-end testing.
*

**Details:** Uses Playwright to simulate keyboard arrows, verify score increments, test collision triggers, and ensure the leaderboard updates correctly.