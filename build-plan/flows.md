```markdown
### Welcome & Nickname Setup Flow

**Trigger**
User visits the application for the first time, or clears their browser cache, or navigates to the application without a saved nickname in `LocalStorage`.

**Happy Path**
1.

**Screen Shown:** `SCR-001` Welcome & Nickname Setup.  

**User Action:** User clicks on the `Input` component (Nickname Input) and types a valid nickname (e.g., "Rahul").  

**System Operation:** Validates that the input length is between 2 and 15 characters and contains only alphanumeric characters.  

**State Change:** `sessionState.nicknameInput` is updated with the typed characters. The `Button` component (Continue) transitions from disabled to enabled.
2.

**Screen Shown:** `SCR-001` Welcome & Nickname Setup.  

**User Action:** User clicks the `Button` component (Continue) or presses the "Enter" key.  

**System Operation:** Saves the validated nickname to `LocalStorage` under the key `snake_player_nickname`. Initializes the user session.  

**State Change:** `sessionState.nickname` is set to "Rahul", `sessionState.isInitialized` is set to `true`, and the router navigates to `SCR-002` Main Menu.

**Failure Paths**
*

**Failure Condition:** Nickname input is empty or less than 2 characters when submission is attempted.  

**Exact Error Shown:** `"Nickname must be between 2 and 15 characters long."`  

**State After Failure:** `sessionState.nicknameInput` remains unchanged, the `Button` component (Continue) is disabled, and the input field transitions to an error state.  

**Recovery Action:** User types additional valid characters to meet the minimum length requirement.
*

**Failure Condition:** Nickname input exceeds 15 characters.  

**Exact Error Shown:** `"Nickname must be between 2 and 15 characters long."`  

**State After Failure:** The input field rejects further character entries beyond 15 characters. If pasted, the string is truncated, and the validation error message is shown.  

**Recovery Action:** User deletes characters until the length is within the 2-15 character limit.
*

**Failure Condition:** Nickname input contains special characters or symbols (e.g., "Rahul!").  

**Exact Error Shown:** `"Nickname can only contain letters and numbers."`  

**State After Failure:** The input field retains the invalid characters but displays the validation error message. The `Button` component (Continue) is disabled.  

**Recovery Action:** User deletes the special characters.
*

**Failure Condition:** `LocalStorage` write operation fails (e.g., private browsing mode blocks writes or storage quota is exceeded).  

**Exact Error Shown:** `"Unable to save your nickname. Please ensure cookies and local storage are enabled."`  

**State After Failure:** `sessionState.isInitialized` remains `false`. The user remains on `SCR-001`.  

**Recovery Action:** User must disable private browsing or free up disk space, then click the `Button` component (Continue) again.

**Empty State**
When the user first arrives at `SCR-001`, the `Input` component (Nickname Input) is empty, displaying the placeholder text `"Enter your nickname..."`. The `Button` component (Continue) is disabled.

**Edge Cases**
*

**Direct Route Bypass:** If the user attempts to bypass setup by navigating directly to `/` (`SCR-002`) or `/play/classic` (`SCR-003`) via the browser address bar, the route guard checks `LocalStorage` for `snake_player_nickname`. If missing, it cancels the navigation and redirects the user to `/welcome` (`SCR-001`).
*

**Concurrent Tab Modification:** If the user has the app open in two tabs, and sets their nickname in Tab A, Tab B listens to the window `storage` event. When the event fires, Tab B detects that `snake_player_nickname` is now populated, updates its internal state, and automatically redirects from `SCR-001` to `SCR-002` without requiring user interaction.

---

### Game Play & Controls Flow

**Trigger**
User clicks the "Play Game" `Button` on `SCR-002` Main Menu, or navigates directly to `/play/:mode` (`SCR-003`).

**Happy Path**
1.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** User views the screen.  

**System Operation:** Checks `LocalStorage` for an active saved game state. If none exists, it initializes a new 20x20 grid, places the snake at coordinates `[(10,10), (10,11), (10,12)]` moving UP, and spawns the first food item at a random coordinate not occupied by the snake.  

**State Change:** `gameState.status` is set to `"ready"`. The `Modal` component (Ready Overlay) is shown.
2.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** User clicks the `Button` component (Start Game) inside the `Modal` or presses the Spacebar.  

**System Operation:** Dismisses the overlay, plays a start sound via Howler.js, and starts the game loop timer running at the default interval (150ms).  

**State Change:** `gameState.status` changes to `"playing"`. The game loop begins ticking.
3.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** User presses the "ArrowLeft" key on their keyboard, or performs a left-swipe gesture on the screen.  

**System Operation:** Captures the input. Validates that the input is not directly opposite to the current direction. Appends `"LEFT"` to the direction input queue.  

**State Change:** `gameState.inputQueue` contains `["LEFT"]`. On the next game loop tick, the system dequeues `"LEFT"`, updates `gameState.direction` to `"LEFT"`, and clears the queue.
4.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** None (Snake moves automatically onto a grid cell containing a food item).  

**System Operation:** Detects collision between the snake's head and the food coordinate. Plays an eating sound via Howler.js. Appends a new segment to the snake's body. Spawns a new food item at a random coordinate that does not intersect with any segment of the snake. Increments the score by 10 points. If the score crosses a threshold of 50 points, it decreases the game loop interval by 10ms (progressive speed scaling, down to a minimum of 50ms).  

**State Change:** `gameState.score` increases by 10. `gameState.snake` length increases by 1. `gameState.tickInterval` decreases if a speed threshold is met. `gameState.food` is updated with new coordinates.
5.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** User presses the "Escape" key or clicks the `Button` component (Pause).  

**System Operation:** Pauses the game loop timer. Keeps the game board fully visible but halts all movement.  

**State Change:** `gameState.status` changes to `"paused"`. The `Modal` component (Pause Overlay) is shown.
6.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** User clicks the `Button` component (Resume) inside the `Modal` or presses the "Escape" key again.  

**System Operation:** Dismisses the pause overlay and restarts the game loop timer using the current `gameState.tickInterval`.  

**State Change:** `gameState.status` changes to `"playing"`.

**Failure Paths**
*

**Failure Condition:** The browser is refreshed or closed mid-game.  

**Exact Error Shown:** None (Silent state persistence and recovery).  

**State After Failure:** The current game state (`gameState.snake`, `gameState.direction`, `gameState.score`, `gameState.tickInterval`, `gameState.food`) is serialized and saved to `LocalStorage` under the key `snake_active_game` on every tick.  

**Recovery Action:** Upon reloading the page and navigating to `SCR-003`, the system detects `snake_active_game`. It displays a `Modal` component (Resume Game) with the text `"An active game was found. Would you like to resume?"` and two `Button` components: `"Resume"` and `"Start New"`. Clicking `"Resume"` restores the saved state and sets `gameState.status` to `"paused"`. Clicking `"Start New"` clears the saved state from `LocalStorage` and initializes a fresh game.

**Empty State**
When entering `SCR-003` for the first time, the board is rendered with the snake and food in their initial static positions. The `Modal` component (Ready Overlay) is displayed over the board with a `Button` component labeled `"Start Game"`.

**Edge Cases**
*   **Input Buffering (Self-Collision Prevention):** If the snake is moving `"UP"` and the user rapidly presses `"ArrowLeft"` then `"ArrowDown"` within a single game tick (e.g., 100ms), a naive system would process both and cause the snake to instantly collide with itself. The input queue handles this by storing both inputs: `["LEFT", "DOWN"]`. On tick 1, only `"LEFT"` is dequeued and processed. On tick 2, `"DOWN"` is dequeued and processed. This ensures the snake performs a valid L-shaped turn without self-colliding.
*

**Food Spawning Lock:** If the snake occupies almost the entire 20x20 grid, random coordinate generation for food could result in an infinite loop. To prevent this, the food spawning algorithm attempts random selection up to 100 times. If all 100 attempts land on the snake's body, the system switches to a deterministic linear scan of the grid, compiling a list of all unoccupied coordinates, and selects one at random. If no empty coordinates remain, the game is successfully completed.

---

### Game Over & Leaderboard Submission Flow

**Trigger**
The snake's head collides with a wall boundary or with any segment of its own body during a game loop tick on `SCR-003` Game Board.

**Happy Path**
1.

**Screen Shown:** `SCR-003` Game Board.  

**User Action:** None (System-triggered collision event).  

**System Operation:** Halts the game loop timer. Plays a collision sound via Howler.js. Checks if the final score qualifies for the Top 10 leaderboard by calling the `LeaderboardService`. Triggers a screen-reader announcement: `"Game Over. Your score is [Score]."`. If the score is a new high score, triggers a screen-reader announcement: `"New High Score!"` and displays a `Toast` component with the message `"New High Score!"`.  

**State Change:** `gameState.status` is set to `"gameover"`. The `Modal` component (Game Over Overlay) is shown, displaying the final score.
2.

**Screen Shown:** `SCR-003` Game Board (Game Over Overlay).  

**User Action:** User clicks the `Button` component (Submit Score).  

**System Operation:** Reads the player's nickname from `LocalStorage` (`snake_player_nickname`), pairs it with the final score and the current ISO timestamp, and saves it to the leaderboard list in `LocalStorage` under the key `snake_leaderboard` via the `LeaderboardService`. Sorts the leaderboard descending by score, keeping only the top 10 entries. Clears the active game state (`snake_active_game`) from `LocalStorage`.  

**State Change:** `gameState.status` remains `"gameover"`. The router navigates to `SCR-004` Leaderboard.
3.

**Screen Shown:** `SCR-004` Leaderboard.  

**User Action:** User views the updated leaderboard list.  

**System Operation:** Reads the top 10 scores from `LocalStorage` and displays them in a table.  

**State Change:** None.

**Failure Paths**
*

**Failure Condition:** `LocalStorage` is full or blocked when attempting to save the new high score.  

**Exact Error Shown:** `"Unable to save your high score to the leaderboard."` (displayed via a `Toast` component).  

**State After Failure:** The score is not saved to the leaderboard. The user remains on the Game Over overlay in `SCR-003`.  

**Recovery Action:** The user can click the `Button` component (Restart) to start a new game, or click the `Button` component (Main Menu) to return to the menu without saving.
*

**Failure Condition:** Leaderboard data in `LocalStorage` is corrupted or contains invalid JSON.  

**Exact Error Shown:** `"Leaderboard data was corrupted and has been reset."` (displayed via a `Toast` component).  

**State After Failure:** The system catches the JSON parsing error, clears the corrupted `snake_leaderboard` key, initializes a new empty array, saves the current user's score as the single entry, and proceeds to `SCR-004`.  

**Recovery Action:** Automatic recovery; the user is redirected to `SCR-004` where their new score is displayed as the #1 entry.

**Empty State**
When a user navigates to `SCR-004` Leaderboard and no high scores have been recorded yet, the table is replaced with the text: `"No high scores recorded yet. Be the first to set a record!"` along with a `Button` component (Play Now) that navigates to `SCR-003`.

**Edge Cases**
*

**Score Tie Handling:** If a player achieves a score that is identical to an existing score on the leaderboard, the new score is placed immediately below the existing score (the older entry retains historical priority).
*

**Score Manipulation Prevention:** The system validates that the submitted score matches the internal state tracked during the active game session. If a user attempts to manually trigger the submit action with a modified score parameter, the validation fails, the submission is rejected, and the system displays a `Toast` component with the exact error: `"Invalid score submission detected."`.

---

### Settings & Developer Console Flow

**Trigger**
User clicks the "Settings" `Button` component on `SCR-002` Main Menu, or navigates directly to `/settings` (`SCR-005`).

**Happy Path**
1.

**Screen Shown:** `SCR-005` Settings.  

**User Action:** User clicks the `Toggle` component (Audio Effects) to turn sound off, and clicks the `Select` component (Theme) to choose "Dark".  

**System Operation:** Mutes all sounds in Howler.js. Removes the `light` class and adds the `dark` class to the `document.documentElement`. Saves these preferences to `LocalStorage` under the key `snake_settings`.  

**State Change:** `settingsState.audio` is set to `false`. `settingsState.theme` is set to `"dark"`.
2.

**Screen Shown:** `SCR-005` Settings.  

**User Action:** User clicks the `Button` component (Developer Console).  

**System Operation:** Navigates to the developer console route `/settings/developer` (`SCR-006`).  

**State Change:** Router updates navigation state.
3.

**Screen Shown:** `SCR-006` Developer Console.  

**User Action:** User clicks the `Toggle` component (Invincibility) to turn it on, and clicks the `Button` component (Instant +50 Score).  

**System Operation:** Sets the invincibility flag in the global developer state. Increments the active game score by 50 points (if a game is currently suspended in the background).  

**State Change:** `devState.invincibility` is set to `true`. `gameState.score` is incremented by 50.

**Failure Paths**
*

**Failure Condition:** User inputs an invalid value for speed override (e.g., letters or a negative number) in the developer console (if using a text input instead of a select).  

**Exact Error Shown:** `"Speed override must be a number between 10 and 500."`  

**State After Failure:** The input field displays an error border. The invalid value is rejected, and the previous valid speed override is retained.  

**Recovery Action:** User enters a valid number between 10 and 500.

**Empty State**
When entering `SCR-005` for the first time, the settings are pre-populated with system defaults: Theme is set to match the user's system preference (detected via `window.matchMedia('(prefers-color-scheme: dark)')`), Audio Effects is toggled to "On", and Swipe Sensitivity is set to "Medium".

**Edge Cases**
*

**Invincibility Gameplay Behavior:** When `devState.invincibility` is enabled, the collision detection logic in the game loop on `SCR-003` is modified. If the snake's head collides with a wall, instead of triggering a game over, the snake wraps around to the opposite side of the grid (e.g., coordinate `x = -1` becomes `x = 19`). If the snake's head collides with its own body, the collision is ignored, and the snake passes through itself.
*

**Mute State Persistence:** If the user mutes audio in `SCR-005`, closes the browser, and returns later, the initialization logic reads `snake_settings` from `LocalStorage` and configures Howler.js to start in a muted state before any game sounds are triggered.

---

## Global States

### Loading Overlay Behavior
Since this is a client-side single-page application, standard page transitions are instantaneous. However, during the initial bundle load or when lazy-loading route components, a full-screen loading overlay is displayed.
*

**Trigger:** App initialization or route chunk fetching.
*

**Behavior:** Blocks all user interactions. Displays a centered, non-interactive loading indicator.
*

**State Change:** `globalState.isLoading` is set to `true`. Once assets are loaded, `globalState.isLoading` is set to `false` and the overlay is dismissed.

### Offline/No-Connection Banner
The application is designed to run entirely client-side and remains fully playable offline.
*

**Trigger:** The browser's network status changes to offline.
*

**Behavior:** A persistent, non-intrusive banner appears at the top of the screen with the text: `"You are offline. The game is fully playable; high scores will be saved locally."`.
*

**State Change:** `globalState.isOffline` is set to `true`. When connection is restored, the banner disappears, and `globalState.isOffline` is set to `false`.

### Session Expiry Interception
There is no user authentication or server-side session management in v1.
*

**Trigger:** `LocalStorage` is cleared or the `snake_player_nickname` key is deleted while the app is running.
*

**Behavior:** The application immediately halts any active game loop, clears the active game state, displays a `Toast` component with the text: `"Session expired. Please enter a nickname to continue."`, and redirects the user to `SCR-001` Welcome & Nickname Setup.
*

**State Change:** `sessionState.isInitialized` is set to `false`, `sessionState.nickname` is set to `null`.

### App Update Prompt
*

**Trigger:** A new build is deployed to Vercel, and the service worker detects an update.
*

**Behavior:** Displays a persistent `Toast` component with the text: `"A new version of Snake is available."` alongside a `Button` component labeled `"Update Now"`.
*

**State Change:** Clicking `"Update Now"` triggers a forced reload of the browser window (`window.location.reload(true)`) to clear the cache and load the latest assets.

---

## Monetization Flows

None for v1.

---

## Files To Create/Edit

### `src/routes/AppRoutes.tsx`
*

**Why:** To define the routing structure of the application using React Router. It implements the route guards that redirect uninitialized users to `/welcome` (`SCR-001`), and handles layout wrappers for global states.

### `src/context/GameContext.tsx`
*

**Why:** To manage the global React state for the application. This includes user session data (`nickname`, `isInitialized`), settings (`theme`, `audio`), active game state (`score`, `status`, `highScore`), and developer options (`invincibility`, `speedOverride`). It handles syncing these states with `LocalStorage`.

### `src/hooks/useGameLoop.ts`
*

**Why:** To implement the core game loop using mutable React refs. This hook manages the game tick interval, processes the direction input queue to prevent self-collision bugs, updates snake coordinates, handles food consumption, and executes wall and self-collision detection.

### `src/services/LeaderboardService.ts`
*

**Why:** To provide an abstraction layer for leaderboard operations. It defines an interface for saving and retrieving high scores. In v1, it implements this interface using `LocalStorage`, allowing for a seamless transition to a remote database API in future versions.

### `src/components/GameBoard.tsx`
*

**Why:** To render the 20x20 grid using CSS Grid. It integrates the `react-swipeable` hook to capture mobile swipe gestures, provides visual feedback for swipes, and renders the snake segments and food items based on coordinates provided by the game loop.

### `src/components/UI/Toast.tsx`
*

**Why:** To provide a reusable notification component for in-game events such as `"New High Score!"`, `"Game Saved!"`, and error messages like `"Unable to save your nickname."`. It supports screen-reader announcements to maintain WCAG 2.1 AA compliance.
```