import type { Coordinate } from '@/types';

/**
 * Checks if the snake head has collided with any of the outer grid walls.
 */
export function checkWallCollision(
  head: Coordinate,
  boardSize: { width: number; height: number }
): boolean {
  return (
    head.x < 0 ||
    head.y < 0 ||
    head.x >= boardSize.width ||
    head.y >= boardSize.height
  );
}

/**
 * Checks if the snake head overlaps with any of its body segments.
 * Starts checking from segment 1, as segment 0 is the head itself.
 */
export function checkSelfCollision(
  head: Coordinate,
  body: Coordinate[]
): boolean {
  if (body.length <= 1) return false;
  
  // Skip index 0 which is the head itself
  for (let i = 1; i < body.length; i++) {
    if (body[i].x === head.x && body[i].y === head.y) {
      return true;
    }
  }
  
  return false;
}
