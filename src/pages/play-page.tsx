import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGameEngine } from '../features/game/hooks/use-game-engine';
import { ScoreBoard } from '../features/game/components/score-board';
import { GameBoard } from '../features/game/components/game-board';
import { GameOverlay } from '../features/game/components/game-overlay';
import { GamePlayErrorBoundary } from '../components/ErrorBoundary';
import { useUserSession } from '../context/UserSessionContext';
import { SwipeZone } from '../features/game/components/swipe-zone';
import { useSettings } from '../context/SettingsContext';
import { logger } from '../utils/logger';

export const PlayPage: React.FC = () => {
  const { mode = 'classic' } = useParams<{ mode: string }>();
  const navigate = useNavigate();
  const { state: sessionState } = useUserSession();
  const { settings } = useSettings();

  // Validate the routing mode param
  useEffect(() => {
    const validModes = ['classic', 'obstacles', 'speedrun'];
    if (!validModes.includes(mode)) {
      logger.warn(`Invalid mode parameter "${mode}" parsed. Redirecting to classic play.`);
      navigate('/play/classic', { replace: true });
    }
  }, [mode, navigate]);

  const engine = useGameEngine();

  // Bind keyboard keydown events to the game engine
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser default arrow keys and space scrolling while playing
      const blockedKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'W', 's', 'S', 'a', 'A', 'd', 'D'];
      if (blockedKeys.includes(e.key) && !engine.isGameOver) {
        e.preventDefault();
      }
      engine.handleKeyPress(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [engine]);

  // Navigate triggers for overlay menu buttons
  const handleViewLeaderboard = () => {
    navigate('/leaderboard');
  };

  const handleViewSettings = () => {
    navigate('/settings');
  };

  return (
    <div className="flex flex-col items-center justify-center p-space-4 w-full max-w-lg mx-auto gap-space-4 select-none">
      {/* Score HUD */}
      <ScoreBoard
        currentScore={engine.score}
        highScore={engine.highScore}
        speedMultiplier={150 / (settings.cheats.speedOverride || (150 - (engine.speedLevel - 1) * 10))}
        playerName={sessionState.nickname || 'Guest'}
      />

      {/* Gameplay Container */}
      <div className="relative w-full aspect-square rounded-radius-lg overflow-hidden shadow-shadow-2 ring-4 ring-[#578a34]">
        <GamePlayErrorBoundary
          currentScore={engine.score}
          onRestart={engine.resetGame}
        >
          {/* Mobile Swipe gesture wrapping zone */}
          <SwipeZone onSwipe={engine.pushInputDirection}>
            <GameBoard
              snake={engine.snake}
              food={engine.food}
              direction={engine.direction}
              eatPulse={engine.eatPulse}
              tickMs={engine.tickMs}
            />
          </SwipeZone>

          {/* Paused / Game Over screen overlay */}
          <GameOverlay
            isPaused={engine.isPaused}
            isGameOver={engine.isGameOver}
            hasStarted={engine.hasStarted}
            score={engine.score}
            highScore={engine.highScore}
            isNewHighScore={engine.isNewHighScore}
            isCheatActive={engine.isCheatActive}
            onResume={engine.startGame}
            onRestart={engine.resetGame}
            onViewLeaderboard={handleViewLeaderboard}
            onViewSettings={handleViewSettings}
          />
        </GamePlayErrorBoundary>
      </div>

      {/* Basic Key Instructions Helper */}
      <div id="game-instructions" className="text-xs text-game-text-secondary mt-space-1 leading-normal text-center">
        {settings.controlType === 'keyboard' ? (
          <p>Use <kbd className="bg-game-border font-mono px-1 rounded">Arrow Keys</kbd> or <kbd className="bg-game-border font-mono px-1 rounded">WASD</kbd> to steer. Press <kbd className="bg-game-border font-mono px-1 rounded">Space</kbd> to Pause.</p>
        ) : (
          <p>Swipe on the board to steer the snake. Press <kbd className="bg-game-border font-mono px-1 rounded">Space</kbd> to Pause.</p>
        )}
      </div>
    </div>
  );
};
export default PlayPage;
