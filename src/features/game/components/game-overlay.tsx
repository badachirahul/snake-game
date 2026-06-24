import React from 'react';
import { Button } from '../../../components/ui/button';
import { Trophy, RotateCcw, Play, Settings, Sparkles } from 'lucide-react';

interface GameOverlayProps {
  isPaused: boolean;
  isGameOver: boolean;
  hasStarted: boolean;
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  isCheatActive: boolean;
  onResume: () => void;
  onRestart: () => void;
  onViewLeaderboard: () => void;
  onViewSettings: () => void;
}

export const GameOverlay: React.FC<GameOverlayProps> = ({
  isPaused,
  isGameOver,
  hasStarted,
  score,
  highScore,
  isNewHighScore,
  isCheatActive,
  onResume,
  onRestart,
  onViewLeaderboard,
  onViewSettings,
}) => {
  if (!isPaused && !isGameOver) return null;

  return (
    <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-sm z-30 flex items-center justify-center p-space-4 select-none rounded-radius-lg animate-fade-in duration-200">
      {/* 1. Game Over State */}
      {isGameOver && (
        <div className="flex flex-col items-center gap-space-4 text-center max-w-sm w-full animate-scale-up">
          <div className="flex flex-col items-center gap-space-1">
            <span className="text-5xl" role="img" aria-label="Game over skull">💀</span>
            <h2 className="text-3xl font-display font-extrabold text-game-error tracking-tight">
              GAME OVER
            </h2>
            <p className="text-xs text-game-text-disabled uppercase tracking-widest font-mono">
              Collided with wall or tail
            </p>
          </div>

          <div className="bg-game-surface/10 border border-game-border/20 rounded-radius-lg px-space-6 py-space-4 w-full flex flex-col gap-space-2 relative overflow-hidden">
            {isNewHighScore && !isCheatActive && (
              <div className="absolute top-0 right-0 bg-game-secondary text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-radius-md flex items-center gap-1">
                <Sparkles size={10} />
                NEW BEST!
              </div>
            )}
            
            <div className="text-xs text-game-text-disabled uppercase font-mono">Final Score</div>
            <div className="text-5xl font-mono font-extrabold text-white leading-none">
              {score}
            </div>

            <div className="border-t border-game-border/10 pt-space-2 mt-space-1 flex justify-between items-center text-xs font-mono text-game-text-secondary">
              <span>Personal Best:</span>
              <span className="font-bold text-game-primary">{highScore}</span>
            </div>

            {isCheatActive && (
              <div className="text-[10px] text-game-warning font-semibold font-mono bg-game-warning/10 border border-game-warning/20 py-1 rounded-radius-sm mt-space-1">
                ⚠️ CHEATS ACTIVE - SCORE INELIGIBLE
              </div>
            )}
          </div>

          <div className="flex flex-col gap-space-2 w-full mt-space-2">
            <Button
              variant="primary"
              size="lg"
              onClick={onRestart}
              className="w-full flex items-center justify-center gap-space-2 font-semibold text-base"
            >
              <RotateCcw size={18} />
              <span>Play Again</span>
            </Button>
            
            <div className="grid grid-cols-2 gap-space-2">
              <Button
                variant="ghost"
                size="md"
                onClick={onViewLeaderboard}
                className="w-full border border-game-border/20 text-white hover:bg-game-surface/10 flex items-center justify-center gap-2"
              >
                <Trophy size={16} />
                <span>Scores</span>
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={onViewSettings}
                className="w-full border border-game-border/20 text-white hover:bg-game-surface/10 flex items-center justify-center gap-2"
              >
                <Settings size={16} />
                <span>Settings</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 2. New Game State */}
      {isPaused && !isGameOver && !hasStarted && (
        <div className="flex flex-col items-center gap-space-5 text-center max-w-sm w-full animate-scale-up">
          <div className="flex flex-col items-center gap-space-1">
            <span className="text-5xl animate-bounce" role="img" aria-label="Snake emoji">🐍</span>
            <h2 className="text-3xl font-display font-extrabold text-game-primary tracking-tight">
              NEW GAME
            </h2>
            <p className="text-xs text-game-text-disabled uppercase tracking-widest font-mono">
              Press Space to Start
            </p>
          </div>

          <div className="bg-game-surface/10 border border-game-border/20 rounded-radius-lg px-space-6 py-space-3 w-full flex justify-around font-mono">
            <div className="flex flex-col w-full items-center">
              <span className="text-[10px] text-game-text-disabled uppercase">High Score to Beat</span>
              <span className="text-2xl font-bold text-game-primary">{highScore}</span>
            </div>
          </div>

          <div className="flex flex-col gap-space-2 w-full mt-space-2">
            <Button
              variant="primary"
              size="lg"
              onClick={onResume}
              className="w-full flex items-center justify-center gap-space-2 font-semibold text-base"
            >
              <Play size={18} />
              <span>Start Game</span>
            </Button>
            
            <Button
              variant="ghost"
              size="md"
              onClick={onViewSettings}
              className="w-full border border-game-border/20 text-white hover:bg-game-surface/10 flex items-center justify-center gap-2"
            >
              <Settings size={16} />
              <span>Settings</span>
            </Button>
          </div>
        </div>
      )}

      {/* 3. Paused State */}
      {isPaused && !isGameOver && hasStarted && (
        <div className="flex flex-col items-center gap-space-5 text-center max-w-sm w-full animate-scale-up">
          <div className="flex flex-col items-center gap-space-1">
            <span className="text-5xl" role="img" aria-label="Pause sign">⏸️</span>
            <h2 className="text-3xl font-display font-extrabold text-game-warning tracking-tight">
              GAME PAUSED
            </h2>
            <p className="text-xs text-game-text-disabled uppercase tracking-widest font-mono">
              Press Space to Resume
            </p>
          </div>

          <div className="bg-game-surface/10 border border-game-border/20 rounded-radius-lg px-space-6 py-space-3 w-full flex justify-around font-mono">
            <div className="flex flex-col">
              <span className="text-[10px] text-game-text-disabled uppercase">Score</span>
              <span className="text-2xl font-bold text-white">{score}</span>
            </div>
            <div className="w-px bg-game-border/10 self-stretch" />
            <div className="flex flex-col">
              <span className="text-[10px] text-game-text-disabled uppercase">High Score</span>
              <span className="text-2xl font-bold text-game-primary">{highScore}</span>
            </div>
          </div>

          <div className="flex flex-col gap-space-2 w-full mt-space-2">
            <div className="grid grid-cols-2 gap-space-2">
              <Button
                variant="primary"
                size="md"
                onClick={onRestart}
                className="w-full flex items-center justify-center gap-2 font-semibold text-sm"
              >
                <RotateCcw size={16} />
                <span>Restart</span>
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={onViewSettings}
                className="w-full border border-game-border/20 text-white hover:bg-game-surface/10 flex items-center justify-center gap-2"
              >
                <Settings size={16} />
                <span>Settings</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default GameOverlay;
