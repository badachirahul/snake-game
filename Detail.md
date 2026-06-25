# Project Technical Overview: Snake Game

A modern, premium Retro Snake Game built with React, Vite, TypeScript, and Tailwind CSS. Below is a structured, crisp breakdown of the technical details, architecture, state management, and critical logic.

---

## 1. Technical Stack
*   **Core:** React 19, TypeScript 6.0, Vite 8.0.
*   **Routing:** React Router DOM (v6).
*   **Styling:** Tailwind CSS (v3) + Vanilla CSS Variables (RGB space-separated for dynamic opacity support, e.g., `bg-game-primary/85`).
*   **Audio:** Howler.js for spatial and volume-controlled gameplay sound effects (`eat`, `crash`, `level-up`, `achievement`).
*   **Gestures:** `react-swipeable` for mobile touch swipe zone mapping.

---

## 2. Project Structure
```
src/
├── components/          # Global UI (Buttons, Theme toggles, AriaAnnouncer, ErrorBoundary)
├── context/             # React Context Providers (Settings, Session, Audio, Toast)
├── features/game/       # Game feature containing Logic and Components
│   ├── components/      # GameBoard, GameOverlay, ScoreBoard, SwipeZone
│   ├── hooks/           # useGameEngine.ts (Core game tick loop)
│   └── utils/           # collision.ts, coordinate.ts, input-queue.ts
├── pages/               # Screen templates (Welcome, Home/Menu, Play, Settings, Leaderboard)
├── routes/              # Route definitions & guards (NicknameGuard, DevModeGuard)
├── services/            # Leaderboard LocalStorage API and Audio managers
├── types/               # Shared TypeScript interfaces & types
└── utils/               # logger.ts, security.ts
```

---

## 3. Global Contexts & State Management
*   **`UserSessionContext`:** 
    *   Tracks nickname, authenticated status, and role (`guest` / `player` / `developer`).
    *   Restores the profile from `localStorage` on mount.
*   **`SettingsContext`:** 
    *   Manages user preferences: `theme` (Light/Dark/System), `soundVolume`, `soundMuted`, and `controlType` (Keyboard/Swipe).
    *   Manages active dev-mode cheat states (Invincibility, Speed override, instant score boost).
    *   *Security Detail:* User settings are persisted, but **active cheats are never persisted** across reloads.
*   **`AudioContext`:** 
    *   Controls volume configuration and handles triggers for game sound effects.

---

## 4. Game Engine (`useGameEngine.ts`)
*   **State & Mutation Synchronization:**
    *   High-frequency variables (like `snake` coordinates, current `direction`, `food` coordinates, and active timers) bypass React's standard state updates and are stored in mutable **React Refs**.
    *   This prevents stale closure bugs inside the async interval loop and eliminates standard re-render latency. The loop is a self-rescheduling `setTimeout` whose interval scales from `150ms` down to `50ms` (~6–20 ticks/sec), not a fixed 60FPS render.
*   **Game Rules:**
    *   **Grid Dimensions:** `20x20` board.
    *   **Snake Starting Length:** exactly `1` segment (just the head `[{ x: 10, y: 10 }]`).
    *   **Scoring:** `+1` per food item eaten.
    *   **Leveling / Pacing:** Game speed increments (decreases interval duration by `10ms`) for every `5` food items eaten. Speed caps at a minimum interval of `50ms`.
*   **Input Buffering:**
    *   Implements a direction command queue (`inputQueueRef`) to buffer fast consecutive keyboard presses, preventing illegal self-collisions (e.g. pressing `Down` then `Left` too quickly).
*   **Persistence (Crash Recovery):**
    *   Auto-saves game state payload (snake, food, score, speed, direction) to `localStorage` on paused state or score change.
    *   Allows players to resume their active session even after closing the tab.

---

## 5. Security & Anti-Cheat (Leaderboard)
*   **Signature Protection:**
    *   The project uses a pure JS synchronous **SHA-256 algorithm** with a secret salt key to generate a signature for each leaderboard score submission:
        `sha256(playerName_score_speedLevel_salt)`
    *   When fetching scores, the `LeaderboardService` recalculates the hash signature for every entry. Tampered or corrupted scores with mismatching signatures are discarded.
*   **Cheat Disqualification:**
    *   If cheat configs (Invincibility or Speed override) are detected during a session, the score is disqualified and prevented from being submitted to the leaderboard.

---

## 6. Route Protection & Guards
*   **`NicknameGuard`:**
    *   Protects `/`, `/play/:mode`, `/settings`, and `/leaderboard`. Redirects users to `/welcome` if no nickname profile has been configured.
*   **`WelcomeGuard`:**
    *   Redirects users back to the home page if a nickname is already set.
*   **`DevModeGuard`:**
    *   Restricts access to `/settings/developer` (Cheat Engine Developer Console). Accessible only if the user has elevated their session role to `developer` via the Developer Settings gate.

---

## 7. Testing
*   **Unit Tests:** Configured using **Vitest** for verifying collision checks, math calculations, leaderboard hashing, and game engine state transitions.
*   **End-to-End Tests:** Configured using **Playwright** for complete user interaction simulation.
