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

    // Step 3: Verify Game Board is rendered and is in paused state
    await expect(page.locator('[data-testid="game-board"]')).toBeVisible();
    await expect(page.locator('text="GAME PAUSED"')).toBeVisible();

    // Step 4: Start playing by pressing Space
    await page.keyboard.press('Space');
    
    // Wait until game over overlay appears (should hit the wall after ~2-3 seconds)
    await expect(page.locator('text="GAME OVER"')).toBeVisible({ timeout: 6000 });

    // Step 5: Verify Final Score text is visible
    await expect(page.locator('text="Final Score"')).toBeVisible();
    
    // Step 6: Go to Leaderboard
    await page.click('button:has-text("Scores")');
    await expect(page).toHaveURL(/\/leaderboard/);

    // Step 7: Verify nickname and score are visible in the leaderboard table
    await expect(page.locator('text="E2EPlayer"')).toBeVisible();
  });
});
