import type { Coordinate } from '@/types';

/**
 * Generates a random coordinate for food that is guaranteed not to overlap with
 * any of the snake's body coordinates on the board.
 */
export function generateRandomFoodPosition(
  snakeBody: Coordinate[],
  boardSize: { width: number; height: number }
): Coordinate {
  const freeCells: Coordinate[] = [];

  for (let x = 0; x < boardSize.width; x++) {
    for (let y = 0; y < boardSize.height; y++) {
      const isOccupied = snakeBody.some(
        (segment) => segment.x === x && segment.y === y
      );
      if (!isOccupied) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    // Grid is fully occupied (game won or board full)
    return { x: -1, y: -1 };
  }

  const randomIndex = Math.floor(Math.random() * freeCells.length);
  return freeCells[randomIndex];
}
