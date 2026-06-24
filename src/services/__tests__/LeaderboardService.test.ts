import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LeaderboardService } from '../leaderboard/local-storage.service';

describe('LeaderboardService', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it('should return an empty array when no scores exist', async () => {
    const scores = await LeaderboardService.getTopScores();
    expect(scores).toEqual([]);
  });

  it('should save and retrieve scores correctly', async () => {
    // Note: submitScore signs the entries automatically
    await LeaderboardService.submitScore('Rahul', 42, 1);
    const scores = await LeaderboardService.getTopScores();
    expect(scores).toHaveLength(1);
    expect(scores[0].playerName).toBe('Rahul');
    expect(scores[0].score).toBe(42);
  });

  it('should sort scores in descending order and limit to top 10', async () => {
    for (let i = 1; i <= 12; i++) {
      await LeaderboardService.submitScore(`Player ${i}`, i * 10, 1);
    }

    const scores = await LeaderboardService.getTopScores();
    expect(scores).toHaveLength(10);
    expect(scores[0].score).toBe(120); // Highest score
    expect(scores[9].score).toBe(30);  // 10th highest score (120, 110, 100, 90, 80, 70, 60, 50, 40, 30)
  });

  it('should reject cheat scores and not save them to top scores', async () => {
    // isCheat = true
    const success = await LeaderboardService.submitScore('Cheater', 100, 5, true);
    expect(success).toBe(false);
    const scores = await LeaderboardService.getTopScores();
    expect(scores).toHaveLength(0);
  });

  it('should silently discard tampered scores without signature matching', async () => {
    // Submit valid score
    await LeaderboardService.submitScore('Legit', 50, 2);
    
    // Manually insert tampered score to localStorage
    const rawScores = localStorage.getItem('snake_v1_leaderboard');
    if (rawScores) {
      const parsed = JSON.parse(rawScores);
      parsed.push({
        id: 'tampered-id',
        playerName: 'Hacker',
        score: 999,
        speedLevel: 5,
        timestamp: new Date().toISOString(),
        signature: 'invalid-signature-here'
      });
      localStorage.setItem('snake_v1_leaderboard', JSON.stringify(parsed));
    }

    // Retrieve and verify Hacking entry is discarded
    const scores = await LeaderboardService.getTopScores();
    expect(scores).toHaveLength(1);
    expect(scores[0].playerName).toBe('Legit');
    expect(scores.some(s => s.playerName === 'Hacker')).toBe(false);
  });
});
