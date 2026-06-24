import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLeaderboard } from '../context/LeaderboardContext';
import { LeaderboardErrorBoundary } from '../components/ErrorBoundary';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { EmptyState } from '../components/ui/empty-state';
import { Trophy, ArrowLeft, Calendar, ShieldAlert } from 'lucide-react';
import { useAudio } from '../context/audio-context';

export const LeaderboardPage: React.FC = () => {
  const { state, clearLeaderboard } = useLeaderboard();
  const { playEffect } = useAudio();
  const navigate = useNavigate();

  const handleGoBack = () => {
    playEffect('click');
    navigate('/');
  };

  const handlePlayNow = () => {
    playEffect('click');
    navigate('/play/classic');
  };

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return '---';
    }
  };

  return (
    <div className="flex flex-col w-full max-w-2xl mx-auto gap-space-4 select-none p-space-2 animate-fade-in duration-200">
      {/* Header controls */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleGoBack}
          className="flex items-center gap-space-2 text-game-text-secondary hover:text-game-text-primary border border-game-border bg-game-surface"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </Button>
        
        <h1 className="text-xl md:text-2xl font-display font-bold text-game-text-primary flex items-center gap-space-2">
          <Trophy className="text-game-warning" size={24} />
          <span>Local Leaderboard</span>
        </h1>
        
        <Button
          variant="primary"
          size="sm"
          onClick={handlePlayNow}
          className="font-semibold text-xs min-h-[36px]"
        >
          Play Game
        </Button>
      </div>

      {/* Leaderboard Table enclosed in ErrorBoundary */}
      <LeaderboardErrorBoundary onReset={clearLeaderboard}>
        {state.entries.length === 0 ? (
          <EmptyState
            title="No High Scores Recorded"
            description="The leaderboard is currently empty. Be the first player to achieve a score and lock your spot in the Hall of Fame!"
            actionLabel="Start Playing"
            onAction={handlePlayNow}
          />
        ) : (
          <Card className="w-full bg-game-surface border border-game-border shadow-shadow-1 overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono" aria-label="Top 10 High Scores Table">
                <thead>
                  <tr className="bg-game-background border-b border-game-border text-game-text-secondary text-xs uppercase select-none">
                    <th className="px-space-4 py-space-3 text-center w-14">Rank</th>
                    <th className="px-space-4 py-space-3 text-left">Player</th>
                    <th className="px-space-4 py-space-3 text-right">Score</th>
                    <th className="px-space-4 py-space-3 text-right">Speed</th>
                    <th className="px-space-4 py-space-3 text-right hidden sm:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {state.entries.map((entry, index) => {
                    const isTopThree = index < 3;
                    const rankMedals = ['🥇', '🥈', '🥉'];
                    
                    return (
                      <tr
                        key={entry.id}
                        className={`border-b border-game-border transition-colors hover:bg-game-background/40
                          ${index === 0 ? 'bg-game-primary/5 text-game-primary font-bold' : 'text-game-text-primary'}
                        `}
                      >
                        <td className="px-space-4 py-space-3 text-center text-sm font-semibold select-none">
                          {isTopThree ? (
                            <span className="text-base" role="img" aria-label={`Rank ${index + 1} medal`}>
                              {rankMedals[index]}
                            </span>
                          ) : (
                            index + 1
                          )}
                        </td>
                        <td className="px-space-4 py-space-3 font-body font-medium flex items-center gap-space-2">
                          <span className="truncate max-w-[120px] sm:max-w-[200px]">
                            {entry.playerName}
                          </span>
                          {entry.isCheat && (
                            <span 
                              className="text-[9px] bg-game-warning/10 text-game-warning border border-game-warning/20 px-1 rounded flex items-center gap-0.5"
                              title="Score achieved with dev cheat active (Disqualified from main ranking)"
                            >
                              <ShieldAlert size={8} />
                              CHEAT
                            </span>
                          )}
                        </td>
                        <td className="px-space-4 py-space-3 text-right text-base font-bold font-mono">
                          {entry.score}
                        </td>
                        <td className="px-space-4 py-space-3 text-right text-sm text-game-text-secondary font-mono">
                          {(150 / (150 - (entry.speedLevel - 1) * 10)).toFixed(2)}x
                        </td>
                        <td className="px-space-4 py-space-3 text-right text-xs text-game-text-disabled hidden sm:table-cell font-mono">
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={10} />
                            {formatDate(entry.timestamp)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </LeaderboardErrorBoundary>
    </div>
  );
};
export default LeaderboardPage;
