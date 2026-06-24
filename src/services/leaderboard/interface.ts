import type { LeaderboardEntry } from '../../types';

export interface ILeaderboardService {
  getTopScores(limit?: number): Promise<LeaderboardEntry[]>;
  submitScore(playerName: string, score: number, speedLevel: number, isCheat?: boolean): Promise<boolean>;
  clearLeaderboard(): Promise<void>;
}
