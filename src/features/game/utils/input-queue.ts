import type { Direction } from '@/types';

/**
 * Validates if the next direction change is legally allowed.
 * Players cannot reverse direction directly (e.g., UP to DOWN or LEFT to RIGHT).
 */
export function isValidDirectionChange(current: Direction, next: Direction): boolean {
  if (current === 'UP' && next === 'DOWN') return false;
  if (current === 'DOWN' && next === 'UP') return false;
  if (current === 'LEFT' && next === 'RIGHT') return false;
  if (current === 'RIGHT' && next === 'LEFT') return false;
  return true;
}

/**
 * Processes the queue of pending inputs and returns the next valid direction
 * to execute in the current game tick, along with the remaining queue buffer.
 */
export function getNextDirection(
  currentDirection: Direction,
  queue: Direction[]
): { nextDirection: Direction; updatedQueue: Direction[] } {
  const updatedQueue = [...queue];

  while (updatedQueue.length > 0) {
    const next = updatedQueue.shift();
    if (next && isValidDirectionChange(currentDirection, next)) {
      return {
        nextDirection: next,
        updatedQueue,
      };
    }
  }

  return {
    nextDirection: currentDirection,
    updatedQueue: [],
  };
}
