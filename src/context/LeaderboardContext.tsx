import React, { createContext, useContext, useState, useEffect } from 'react';
import type { LeaderboardState, LeaderboardContextType, LeaderboardEntry } from '../types';
import { LeaderboardService } from '../services/leaderboard';
import { logger } from '../utils/logger';

const LeaderboardContext = createContext<LeaderboardContextType | undefined>(undefined);

export const LeaderboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LeaderboardState>({
    entries: [],
    isLoading: false,
    error: null,
    lastFetched: null,
  });

  const fetchLeaderboard = async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const scores = await LeaderboardService.getTopScores();
      setState({
        entries: scores,
        isLoading: false,
        error: null,
        lastFetched: new Date().toISOString(),
      });
      logger.info('Leaderboard scores fetched successfully in context.');
    } catch (e: any) {
      const errMsg = e?.message || 'Failed to fetch leaderboard';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errMsg,
      }));
      logger.error('Failed to fetch leaderboard in context', e);
    }
  };

  const submitScore = async (
    playerNameOrEntry: string | Omit<LeaderboardEntry, 'timestamp'>,
    score?: number,
    speedLevel?: number
  ): Promise<boolean> => {
    let name: string;
    let finalScore: number;
    let level: number;

    if (typeof playerNameOrEntry === 'object') {
      name = playerNameOrEntry.playerName;
      finalScore = playerNameOrEntry.score;
      level = playerNameOrEntry.speedLevel;
    } else {
      name = playerNameOrEntry;
      finalScore = score ?? 0;
      level = speedLevel ?? 1;
    }

    try {
      const qualified = await LeaderboardService.submitScore(name, finalScore, level);
      // Re-fetch scores so context matches state instantly
      await fetchLeaderboard();
      return qualified;
    } catch (e) {
      logger.error('Failed to submit score in context', e);
      return false;
    }
  };

  const clearLeaderboard = async () => {
    try {
      await LeaderboardService.clearLeaderboard();
      setState({
        entries: [],
        isLoading: false,
        error: null,
        lastFetched: new Date().toISOString(),
      });
    } catch (e) {
      logger.error('Failed to clear leaderboard in context', e);
    }
  };

  // Fetch initial leaderboard on context load
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <LeaderboardContext.Provider value={{ state, fetchLeaderboard, submitScore, clearLeaderboard }}>
      {children}
    </LeaderboardContext.Provider>
  );
};

export const useLeaderboard = () => {
  const context = useContext(LeaderboardContext);
  if (!context) {
    throw new Error('useLeaderboard must be used within a LeaderboardProvider');
  }
  return context;
};
export default LeaderboardContext;
