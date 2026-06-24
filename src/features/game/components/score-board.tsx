import React, { useEffect, useState } from 'react';
import { Sparkles, Gauge, Trophy } from 'lucide-react';

interface ScoreBoardProps {
  currentScore: number;
  highScore: number;
  speedMultiplier: number;
  playerName: string;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  currentScore,
  highScore,
  speedMultiplier,
  playerName,
}) => {
  const [animateScore, setAnimateScore] = useState(false);

  // Trigger scale pop animation when score increases
  useEffect(() => {
    if (currentScore > 0) {
      setAnimateScore(true);
      const timer = setTimeout(() => setAnimateScore(false), 150);
      return () => clearTimeout(timer);
    }
  }, [currentScore]);

  const isNewRecord = currentScore > highScore && highScore > 0;

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-space-3 bg-game-surface border border-game-border rounded-radius-lg px-space-4 py-space-3 w-full shadow-shadow-1 select-none transition-colors duration-200">
      {/* Player Profile Nickname */}
      <div className="flex items-center gap-space-2 text-left self-start md:self-auto">
        <div className="text-xs text-game-text-secondary font-mono">
          Player: <span className="font-semibold text-game-text-primary text-sm font-body">{playerName}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between sm:justify-end gap-space-6 w-full md:w-auto font-mono">
        {/* Score Widget */}
        <div className="flex items-center gap-space-2">
          <span className="text-[10px] text-game-text-secondary uppercase tracking-wider">Score</span>
          <span 
            className={`text-xl font-bold text-game-text-primary transition-all duration-100
              ${animateScore ? 'scale-125 text-game-primary animate-score-pop' : ''}
            `}
          >
            {currentScore}
          </span>
        </div>

        {/* High Score Widget */}
        <div className="flex items-center gap-space-2 relative">
          <Trophy size={14} className="text-game-warning" />
          <span className="text-[10px] text-game-text-secondary uppercase tracking-wider">Best</span>
          <span className="text-xl font-bold text-game-text-primary">
            {Math.max(currentScore, highScore)}
          </span>
          {isNewRecord && (
            <span className="absolute -top-3 -right-6 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-game-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-game-secondary"></span>
            </span>
          )}
        </div>

        {/* Speed Widget */}
        <div className="flex items-center gap-space-2">
          <Gauge size={14} className="text-game-accent" />
          <span className="text-[10px] text-game-text-secondary uppercase tracking-wider">Speed</span>
          <span className="text-xl font-bold text-game-accent">
            {speedMultiplier.toFixed(2)}x
          </span>
        </div>
      </div>
    </div>
  );
};
export default ScoreBoard;
