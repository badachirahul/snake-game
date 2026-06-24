import { logger } from './logger';
import type { LeaderboardEntry } from '../types';

const CURRENT_SCHEMA_VERSION = '1.0.0';

export function runMigrations(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const storedVersion = localStorage.getItem('snake_v1_version');

    if (!storedVersion) {
      logger.info('No schema version found. Running initial storage migrations.');

      // Legacy migration: Convert old single-integer high score to Top 10 format
      const legacyHighScore = localStorage.getItem('high_score');
      if (legacyHighScore) {
        const scoreVal = parseInt(legacyHighScore, 10);
        if (!isNaN(scoreVal)) {
          logger.info(`Migrating legacy high score of ${scoreVal} to Top 10 leaderboard.`);
          
          const initialLeaderboard: LeaderboardEntry[] = [{
            id: 'legacy-id',
            playerName: 'Player',
            score: scoreVal,
            speedLevel: 1,
            timestamp: new Date().toISOString()
          }];
          
          localStorage.setItem('snake_v1_leaderboard', JSON.stringify(initialLeaderboard));
        }
        localStorage.removeItem('high_score');
      }
    }

    // Set current version to mark migration completion
    localStorage.setItem('snake_v1_version', CURRENT_SCHEMA_VERSION);
    logger.info(`Storage schemas verified at version ${CURRENT_SCHEMA_VERSION}`);
  } catch (error) {
    logger.error('Failed to run local storage migrations', error);
  }
}
