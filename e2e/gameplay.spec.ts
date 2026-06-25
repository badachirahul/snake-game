import { test, expect } from '@playwright/test';

test.describe('Snake Gameplay Flow', () => {
  test('should allow a user to enter nickname, play, crash, and see high score', async ({ page }) => {
    // Navigate to root path (which should redirect to /welcome if no nickname exists)
    await page.goto('/');

    // Step 1: Enter Nickname
    const nicknameInput = page.locator('#nickname');
    await expect(nicknameInput).toBeVisible();
    await nicknameInput.fill('E2EPlayer');
    await page.click('button:has-text("Let\'s Play")');

    // Step 2: Main Menu should be visible, containing "Play Game"
    const playButton = page.locator('text="Play Game"');
    await expect(playButton).toBeVisible();
    await playButton.click();

    // Step 3: Verify Game Board is rendered and shows the pre-start overlay
    await expect(page.locator('[data-testid="game-board"]')).toBeVisible();
    await expect(page.locator('text="NEW GAME"')).toBeVisible();

    // Step 4: Start playing by pressing Space
    await page.keyboard.press('Space');

    // Walls now wrap instead of ending the game: after driving straight into
    // the right wall for a moment the game must still be running.
    await page.waitForTimeout(2000);
    await expect(page.locator('text="GAME OVER"')).toHaveCount(0);

    // Step 4b: Force a deterministic self-collision. Since walls now wrap, the
    // only way to end the game is to run into the body. Seed a coiled snake
    // whose next forward step lands on itself, remount the page so the engine
    // restores it, then start.
    await page.evaluate(() => {
      localStorage.setItem('snake_v1_active_state', JSON.stringify({
        boardSize: { width: 20, height: 20 },
        // Head at (10,10) heading RIGHT; (11,10) is already part of the body.
        snake: [
          { x: 10, y: 10 }, { x: 10, y: 11 }, { x: 11, y: 11 },
          { x: 11, y: 10 }, { x: 12, y: 10 },
        ],
        direction: 'RIGHT',
        directionQueue: [],
        food: { x: 2, y: 2 },
        score: 5,
        speed: 150,
        isPaused: true,
        isInvincible: false,
        isCheat: false,
        lastUpdated: new Date().toISOString(),
      }));
    });

    // Remount the play page via client-side navigation (a full reload would
    // lose the in-memory session before the guard runs) so the engine restores
    // the seeded state.
    await page.getByRole('link', { name: /Retro Snake/ }).click();
    await expect(page.locator('text="Play Game"')).toBeVisible();
    await page.click('text="Play Game"');
    await expect(page.locator('[data-testid="game-board"]')).toBeVisible();

    const gameOver = page.locator('text="GAME OVER"');
    await page.keyboard.press('Space'); // start -> first tick collides with body
    await expect(gameOver).toBeVisible({ timeout: 6000 });

    // Step 5: Verify Final Score text is visible
    await expect(page.locator('text="Final Score"')).toBeVisible();
    
    // Step 6: Go to Leaderboard
    await page.click('button:has-text("Scores")');
    await expect(page).toHaveURL(/\/leaderboard/);

    // Step 7: Verify nickname and score are visible in the leaderboard table
    await expect(page.locator('text="E2EPlayer"')).toBeVisible();
  });
});
