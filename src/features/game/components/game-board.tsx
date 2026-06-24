import React from 'react';
import type { Coordinate, Direction } from '../../../types';

interface GameBoardProps {
  snake: Coordinate[];
  food: Coordinate;
  direction: Direction;
  gridSize?: number;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  snake,
  food,
  direction,
  gridSize = 20,
}) => {
  // Generate flat array of cell coordinates
  const cells: Coordinate[] = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      cells.push({ x, y });
    }
  }

  // Get rounded corners class for the snake head based on its direction
  const getHeadRoundedClass = (dir: Direction) => {
    switch (dir) {
      case 'UP':
        return 'rounded-t-md rounded-b-[2px]';
      case 'DOWN':
        return 'rounded-b-md rounded-t-[2px]';
      case 'LEFT':
        return 'rounded-l-md rounded-r-[2px]';
      case 'RIGHT':
        return 'rounded-r-md rounded-l-[2px]';
      default:
        return 'rounded-md';
    }
  };

  return (
    <div
      data-testid="game-board"
      className="grid grid-cols-[repeat(20,minmax(0,1fr))] grid-rows-[repeat(20,minmax(0,1fr))] border-4 border-game-border bg-game-surface w-full aspect-square relative rounded-radius-lg overflow-hidden shadow-shadow-2 focus:ring-2 focus:ring-game-accent focus:ring-offset-2 select-none"
      role="application"
      aria-label="Snake Game Board"
      aria-describedby="game-instructions"
    >
      {cells.map((cell) => {
        const isHead = snake[0] && snake[0].x === cell.x && snake[0].y === cell.y;
        const isBody = snake.slice(1).some((segment) => segment.x === cell.x && segment.y === cell.y);
        const isFood = food.x === cell.x && food.y === cell.y;

        let cellContent = null;
        let cellClass = 'border-[0.5px] border-game-border/30 bg-game-surface/20';

        if (isHead) {
          cellContent = (
            <div 
              className={`w-full h-full bg-game-primary shadow-sm flex items-center justify-center relative ${getHeadRoundedClass(direction)}`}
            >
              {/* Snake eyes for extra premium detailing! */}
              <div 
                className={`absolute w-1.5 h-1.5 bg-game-surface rounded-full flex items-center justify-center
                  ${direction === 'UP' ? 'top-1.5 left-1.5' : ''}
                  ${direction === 'DOWN' ? 'bottom-1.5 left-1.5' : ''}
                  ${direction === 'LEFT' ? 'top-1.5 left-1.5' : ''}
                  ${direction === 'RIGHT' ? 'top-1.5 right-1.5' : ''}
                `}
              >
                <div className="w-0.5 h-0.5 bg-game-text-primary rounded-full" />
              </div>
              <div 
                className={`absolute w-1.5 h-1.5 bg-game-surface rounded-full flex items-center justify-center
                  ${direction === 'UP' ? 'top-1.5 right-1.5' : ''}
                  ${direction === 'DOWN' ? 'bottom-1.5 right-1.5' : ''}
                  ${direction === 'LEFT' ? 'bottom-1.5 left-1.5' : ''}
                  ${direction === 'RIGHT' ? 'bottom-1.5 right-1.5' : ''}
                `}
              >
                <div className="w-0.5 h-0.5 bg-game-text-primary rounded-full" />
              </div>
            </div>
          );
        } else if (isBody) {
          // Render body with soft primary color and rounded corners
          cellContent = (
            <div className="w-full h-full bg-game-primary/85 rounded-[3px] scale-[0.93] shadow-sm transition-transform duration-100" />
          );
        } else if (isFood) {
          // Pulse animation on the food dot
          cellContent = (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-4/5 h-4/5 bg-game-secondary rounded-full shadow-md animate-pulse-fast relative flex items-center justify-center">
                {/* Visual shine asset */}
                <div className="absolute top-1 left-1 w-1 h-1 bg-white/70 rounded-full" />
              </div>
            </div>
          );
        }

        return (
          <div
            key={`${cell.x}-${cell.y}`}
            className={`${cellClass} flex items-center justify-center aspect-square`}
          >
            {cellContent}
          </div>
        );
      })}
    </div>
  );
};
export default GameBoard;
