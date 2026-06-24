```markdown
# Testing

Strategy and Specification: Snake Game

This document defines the complete testing strategy, test layers, mocking rules, automation configurations, and manual QA protocols for the modern browser-based Snake Game.

---

## Strategy

### TDD vs. Test-After Approach
We adopt a hybrid testing model optimized for game development. We use **Test-Driven Development (TDD)** for the core game engine mechanics (coordinate math, collision logic, input queue buffering, and speed scaling) where logic is pure, deterministic, and highly critical. We use a **Test-After** approach for UI components, routing, theme toggles, and audio integrations, where visual feedback and DOM integration are more efficiently verified after initial implementation.

### Testing

Philosophy
We treat our test suite as the ultimate source of truth for game mechanics and user experience. By enforcing a strict division between pure coordinate math (TDD) and browser rendering (Test-After), we guarantee a bug-free, 60 FPS gameplay experience that remains highly maintainable. We prioritize eliminating input latency and self-collision bugs through rigorous automated unit testing of the input queue, while utilizing end-to-end tests to verify cross-browser layout compatibility, swipe gestures, and accessibility compliance.

### Coverage Targets
*   **Unit Tests (Core Math, Services, Utilities):** 95% Statement / 95% Branch Coverage
*   **Integration Tests (React Hooks, Contexts, State Stores):** 85% Statement / 80% Branch Coverage
*   **End-to-End Tests (Critical User Journeys):** 70% Scenario Coverage

---

## Test Layers

### 1. Unit Tests
*

**What it tests:** Coordinate grid boundaries (20x20), next head position calculations, wall collision detection, self-collision detection, input queue buffering, speed scaling math, and leaderboard sorting/truncation algorithms.
*

**What it deliberately does not test:** DOM rendering, CSS Grid layouts, audio playback, routing, and browser storage persistence.
*

**Target Ratio:** 60% of the total test suite.
*

**Tooling:** Vitest, TypeScript.

### 2. Integration Tests
*

**What it tests:** React state synchronization, custom hooks (`useGameLoop`, `useSwipeable`), LocalStorage state persistence and recovery, theme toggles, audio triggers (Howler.js mock calls), and developer mode activation sequences.
*

**What it deliberately does not test:** Real browser rendering engines, physical touch gestures, and cross-origin navigation.
*

**Target Ratio:** 30% of the total test suite.
*

**Tooling:** Vitest, React Testing Library (`@testing-library/react`), `@testing-library/user-event`.

### 3. End-to-End (E2E) Tests
*

**What it tests:** Complete game loops (Welcome -> Play -> Crash -> High Score Entry -> Leaderboard), responsive layout scaling, physical keyboard inputs, simulated swipe gestures, offline resilience, and ARIA live region announcements.
*

**What it deliberately does not test:** Micro-level state math or unit-level edge cases of the collision engine.
*

**Target Ratio:** 10% of the total test suite.
*

**Tooling:** Playwright.

---

## Naming Conventions

### File Naming Pattern
*

**Unit Tests:** `src/**/*.test.ts`
*

**Integration Tests:** `src/**/*.test.tsx`
*   **End-to-End Tests:** `e2e/**/*.spec.ts`

### Describe/It Block Naming Convention
We use the BDD (Behavior-Driven Development) style:
*   `describe('ClassNameOrHookName', ...)`
*   `describe('methodOrFeatureName', ...)`
*   `it('should [expected behavior] when [given scenario]', ...)`

### Assertion Style
*

**Vitest:** BDD-style `expect(actual).toBe(expected)` or `expect(actual).toEqual(expected)`.
*

**Playwright:** Web-first assertions `await expect(locator).toBeVisible()`.

### Domain-Specific Examples
1.

**Unit Test:** 
    ```typescript
    describe('CollisionService', () => {
      it('should return true when the snake head coordinate is outside the 20x20 boundary', () => {
        const head = { x: 20, y: 10 }; // 0-indexed 20x20 grid (0-19)
        expect(CollisionService.checkWallCollision(head, { width: 20, height: 20 })).toBe(true);
      });
    });
    ```
2.

**Integration Test:** 
    ```typescript
    describe('useGameEngine', () => {
      it('should process only the first queued direction change per game tick to prevent instant self-collision', () => {
        const { result } = renderHook(() => useGameEngine());
        // Simulate rapid keypresses within a single tick
        act(() => {
          result.current.handleKeyPress('ArrowDown');
          result.current.handleKeyPress('ArrowLeft');
        });
        expect(result.current.inputQueue).toEqual(['ArrowDown']);
      });
    });
    ```
3.  **E2E Test:**
    ```typescript
    describe('Leaderboard Flow', () => {
      it('should display the new high score in the top 10 list when a game ends with a qualifying score', async ({ page }) => {
        await page.goto('/play');
        // Playwright inputs and game simulation...
        await expect(page.locator('[aria-live="polite"]')).toContainText('New High Score!');
      });
    });
    ```

---

## Mocking Rules

### What Must Always Be Mocked
*

**External APIs:** Any future HTTP calls to remote leaderboards (mocked via `LeaderboardService` interface or MSW).
*

**Audio Playback:** `Howler.js` (`Howl` class methods like `play`, `stop`, `mute`).
*

**Time and Game Loops:** `window.requestAnimationFrame`, `setInterval`, and `setTimeout` (using Vitest fake timers).
*

**Randomness:** Food coordinate generation (mocked to return deterministic coordinates for reproducible tests).
*   **Speech Synthesis / Screen Readers:** Mock ARIA live region updates or assert directly on DOM changes of container elements with `aria-live="assertive"`.

### What Must Never Be Mocked
*

**Core Business Logic:** Collision detection math, coordinate transformations, and grid boundaries.
*

**State Reducers:** Pure functions managing game state transitions.
*

**The Module Under Test:** The specific component, hook, or service currently being verified.

### Mocking Strategy
We use Vitest's built-in mocking utilities (`vi.fn()`, `vi.mock()`, `vi.useFakeTimers()`). For E2E tests, we use Playwright's native route interception capabilities to mock network requests when swapping from LocalStorage to a remote API.

---

## Critical Test Cases

### Feature 1: Game Loop & Movement
*   `it should advance the snake head by one grid unit in the current direction when a game tick occurs`
*   `it should ignore reverse direction keypresses (e.g., Left while moving Right) when the user attempts to turn 180 degrees instantly`
*   `it should queue multiple rapid keypresses and process exactly one direction change per game tick when the user inputs directions faster than the tick rate`
*   `it should maintain a consistent game loop interval of 150ms when the game starts at level 1`

### Feature 2: Collision & Game Over
*   `it should trigger game over when the snake head coordinate exceeds the 20x20 grid boundary (x < 0 || x >= 20 || y < 0 || y >= 20)`
*   `it should trigger game over when the snake head coordinate matches any coordinate in its own body array`
*   `it should not trigger game over when the snake head is adjacent to but not overlapping its body or walls`

### Feature 3: Score & Speed Progression
*   `it should increment the score by 1 and spawn a new food item when the snake head overlaps the food coordinate`
*   `it should decrease the game loop interval (increase speed) when the score crosses predefined level thresholds (every 5 points)`
*   `it should ensure the food coordinate never spawns on any coordinate currently occupied by the snake body`

### Feature 4: State Persistence
*   `it should save the active snake coordinates, direction, and score to LocalStorage when the game state changes`
*   `it should restore the active game state from LocalStorage on mount when a saved game session exists`
*   `it should clear the saved active game state from LocalStorage when a game over event occurs`

### Feature 5: Leaderboard & Auth
*   `it should insert a new score into the top 10 leaderboard when the score is higher than the 10th score`
*   `it should sort the leaderboard in descending order and truncate to exactly 10 entries when a new score is added`
*   `it should reject nickname submissions that are empty or exceed 15 characters when the user sets their profile`

### Feature 6: Developer / Cheat Modes
*   `it should prevent game over on wall or self-collision when invincibility mode is active`
*   `it should instantly increase the score by 10 points when the developer score boost hotkey is pressed`
*   `it should activate developer mode when the passcode 'SNAKEDEV2026' is entered in settings`

---

## CI Checks

We use GitHub Actions to run automated checks on every Pull Request and push to the `main` branch.

| Check Name | Test Layer | Blocking? | Required Pass Threshold | Estimated Runtime Target |
| :--- | :--- | :--- | :--- | :--- |
| **Linter & Type Check** | Static Analysis | Yes (Fail Build) | 100% Pass (No warnings) | < 15 seconds |
| **Unit Tests** | Unit (Vitest) | Yes (Fail Build) | 100% Pass, 95% Coverage | < 20 seconds |
| **Integration Tests** | Integration (Vitest) | Yes (Fail Build) | 100% Pass, 85% Coverage | < 30 seconds |
| **End-to-End Tests** | E2E (Playwright) | Yes (Fail Build) | 100% Pass | < 2 minutes |

---

## Manual QA Checklist

These scenarios must be verified manually on physical devices before every release as automated tests cannot reliably cover them.

### Feature: Audio & Sound Effects
- [ ] Verify that eating food plays the 'eat' sound effect instantly without lag or audio clipping.
- [ ] Verify that crashing plays the 'crash' sound effect.
- [ ] Verify that toggling the mute button in Settings completely silences all game audio instantly.
- [ ] Verify that audio levels remain consistent and do not distort on mobile speakers.

### Feature: Mobile Swipe Gestures
- [ ] Verify that swiping up, down, left, and right on a physical mobile device changes the snake's direction reliably.
- [ ] Verify that subtle visual feedback (e.g., a temporary ripple or arrow overlay) appears at the swipe zone location.
- [ ] Verify that swiping does not cause the browser window to scroll, bounce, or zoom.
- [ ] Verify that swipe sensitivity is responsive but does not trigger accidental turns on minor finger adjustments.

### Feature: Accessibility (WCAG 2.1 AA)
- [ ] Verify that a screen reader (VoiceOver on iOS/macOS, TalkBack on Android) announces "Game Over. Final Score: X" immediately when a collision occurs.
- [ ] Verify that a screen reader announces "New High Score!" when the player enters the top 10.
- [ ] Verify that all buttons and interactive elements are focusable via `Tab` and can be activated via `Enter` or `Space`.
- [ ] Verify that the color contrast ratio for both Light and Dark themes meets the 4.5:1 minimum requirement for text and game elements.

### Feature: Theme Toggle & System Preference
- [ ] Verify that the app defaults to Dark mode if the operating system is set to dark preference, and Light mode if set to light.
- [ ] Verify that clicking the manual theme toggle overrides the system preference and persists across page refreshes.

---

## Files To Create/Edit

Below are the exact configuration and test files required to implement this testing strategy.

### 1. `vitest.config.ts`
*

**Path:** `vitest.config.ts`
*

**Why:** Configures Vitest for React 19, TypeScript, DOM testing environment, and coverage reporting.
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/main.tsx', 'src/vite-env.d.ts', 'src/test/**/*'],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### 2. `src/test/setup.ts`
*

**Path:** `src/test/setup.ts`
*

**Why:** Sets up global mocks for Vitest, including LocalStorage, Howler.js, and browser APIs.
```typescript
import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock LocalStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock Howler.js
vi.mock('howler', () => {
  return {
    Howl: vi.fn().mockImplementation(() => ({
      play: vi.fn(),
      stop: vi.fn(),
      mute: vi.fn(),
      volume: vi.fn(),
    })),
  };
});

// Mock SpeechSynthesis for Accessibility Tests
const mockSpeechSynthesis = {
  speak: vi.fn(),
  cancel: vi.fn(),
  speakUtterance: vi.fn(),
};
Object.defineProperty(window, 'speechSynthesis', { value: mockSpeechSynthesis });
```

### 3. `playwright.config.ts`
*

**Path:** `playwright.config.ts`
*

**Why:** Configures Playwright for cross-browser E2E testing (Chromium, Firefox, WebKit) and development server integration.
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 4. `src/services/__tests__/LeaderboardService.test.ts`
*

**Path:** `src/services/__tests__/LeaderboardService.test.ts`
*

**Why:** Verifies the leaderboard sorting, truncation, and LocalStorage persistence logic.
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LeaderboardService } from '../LeaderboardService';

describe('LeaderboardService', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('should return an empty array when no scores exist', async () => {
    const scores = await LeaderboardService.getScores();
    expect(scores).toEqual([]);
  });

  it('should save and retrieve scores correctly', async () => {
    const scoreEntry = { name: 'Rahul', score: 42, timestamp: '2026-06-23T10:00:00Z' };
    await LeaderboardService.submitScore(scoreEntry);
    const scores = await LeaderboardService.getScores();
    expect(scores).toHaveLength(1);
    expect(scores[0]).toEqual(scoreEntry);
  });

  it('should sort scores in descending order and limit to top 10', async () => {
    for (let i = 1; i <= 12; i++) {
      await LeaderboardService.submitScore({
        name: `Player ${i}`,
        score: i * 10,
        timestamp: new Date().toISOString(),
      });
    }

    const scores = await LeaderboardService.getScores();
    expect(scores).toHaveLength(10);
    expect(scores[0].score).toBe(120); // Highest score
    expect(scores[9].score).toBe(30);  // 10th highest score (110, 100, 90, 80, 70, 60, 50, 40, 30)
  });
});
```

### 5. `src/hooks/__tests__/useGameEngine.test.ts`
*

**Path:** `src/hooks/__tests__/useGameEngine.test.ts`
*

**Why:** Tests the core game loop mechanics, collision detection, and input queue buffering.
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGameEngine } from '../useGameEngine';

describe('useGameEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useGameEngine());
    expect(result.current.score).toBe(0);
    expect(result.current.isGameOver).toBe(false);
    expect(result.current.isPaused).toBe(true);
  });

  it('should advance snake on game tick', () => {
    const { result } = renderHook(() => useGameEngine());
    
    act(() => {
      result.current.startGame();
    });

    const initialHead = result.current.snake[0];
    
    act(() => {
      vi.advanceTimersByTime(150); // Advance one game tick
    });

    const newHead = result.current.snake[0];
    expect(newHead.x).toBe(initialHead.x + 1); // Default direction is Right
  });

  it('should buffer input and process only one direction change per tick', () => {
    const { result } = renderHook(() => useGameEngine());

    act(() => {
      result.current.startGame();
      result.current.handleKeyPress('ArrowDown');
      result.current.handleKeyPress('ArrowLeft'); // Rapid second press
    });

    // Only ArrowDown should be processed on the next tick
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(result.current.direction).toBe('DOWN');
  });
});
```

### 6. `e2e/gameplay.spec.ts`
*

**Path:** `e2e/gameplay.spec.ts`
*

**Why:** E2E test simulating a full gameplay session, collision, and score submission.
```typescript
import { test, expect } from '@playwright/test';

test.describe('Snake Gameplay Flow', () => {
  test('should allow a user to enter nickname, play, crash, and see high score', async ({ page }) => {
    await page.goto('/');

    // Step 1: Enter Nickname
    const nicknameInput = page.locator('input[placeholder*="nickname"]');
    await expect(nicknameInput).toBeVisible();
    await nicknameInput.fill('TestPlayer');
    await page.click('button:has-text("Start Game")');

    // Step 2: Verify Game Board is rendered
    await expect(page.locator('[data-testid="game-board"]')).toBeVisible();

    // Step 3: Start playing (unpause)
    await page.keyboard.press('Space');

    // Step 4: Simulate crash by driving into wall
    // Hold Right arrow key or wait for it to hit the right boundary
    await page.waitForTimeout(3500); // 20 grid units * 150ms = 3000ms to hit wall

    // Step 5: Verify Game Over Screen
    await expect(page.locator('text=Game Over')).toBeVisible();
    await expect(page.locator('text=Final Score')).toBeVisible();

    // Step 6: Verify Leaderboard Navigation
    await page.click('button:has-text("Leaderboard")');
    await expect(page.url()).toContain('/leaderboard');
    await expect(page.locator('text=TestPlayer')).toBeVisible();
  });
});
```

### 7. `.github/workflows/ci-cd.yml`
*

**Path:** `.github/workflows/ci-cd.yml`
*

**Why:** GitHub Actions configuration to run linter, tests, and E2E checks on every PR.
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  verify:
    runs-on: ubuntu-latest

    steps:
    - name: Checkout Repository
      uses: actions/checkout@v4

    - name: Set up Node.js
      uses: actions/setup-node@v4
      with:
        node-version: 20
        cache: 'npm'

    - name: Install Dependencies
      run: npm ci

    - name: Run Linter & Type Check
      run: |
        npm run lint
        npm run typecheck

    - name: Run Unit & Integration Tests
      run: npm run test:run -- --coverage

    - name: Install Playwright Browsers
      run: npx playwright install --with-deps

    - name: Run End-to-End Tests
      run: npm run test:e2e

    - name: Upload Test Report
      if: always()
      uses: actions/upload-artifact@v4
      with:
        name: playwright-report
        path: playwright-report/
        retention-days: 30
```
```