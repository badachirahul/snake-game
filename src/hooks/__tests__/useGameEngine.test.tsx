import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGameEngine } from '../../features/game/hooks/use-game-engine';
import { UserSessionProvider } from '../../context/UserSessionContext';
import { SettingsProvider } from '../../context/SettingsContext';
import { AudioProvider } from '../../context/audio-context';
import React from 'react';

// Mock canvas-confetti to prevent unhandled clearRect exceptions in JSDOM
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

// Mock coordinate utils to return a predictable second food position
vi.mock('../../features/game/utils/coordinate', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../features/game/utils/coordinate')>();
  return {
    ...original,
    generateRandomFoodPosition: vi.fn().mockImplementation(() => {
      return { x: 15, y: 10 };
    }),
  };
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SettingsProvider>
    <AudioProvider>
      <UserSessionProvider>
        {children}
      </UserSessionProvider>
    </AudioProvider>
  </SettingsProvider>
);

describe('useGameEngine', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useGameEngine(), { wrapper });
    expect(result.current.score).toBe(0);
    expect(result.current.isGameOver).toBe(false);
    expect(result.current.isPaused).toBe(true);
    expect(result.current.hasStarted).toBe(false);
  });

  it('should advance snake on game tick when started', () => {
    const { result } = renderHook(() => useGameEngine(), { wrapper });
    
    act(() => {
      result.current.startGame();
    });

    expect(result.current.hasStarted).toBe(true);

    const initialHead = { ...result.current.snake[0] };
    
    act(() => {
      vi.advanceTimersByTime(150); // Advance one game tick
    });

    const newHead = result.current.snake[0];
    expect(newHead.x).toBe(initialHead.x + 1); // Default direction is RIGHT, so X increments
  });

  it('should buffer input and process only one direction change per tick', () => {
    const { result } = renderHook(() => useGameEngine(), { wrapper });

    act(() => {
      result.current.startGame();
    });

    act(() => {
      result.current.handleKeyPress('ArrowDown');
      result.current.handleKeyPress('ArrowLeft'); // Rapid second press in same tick
    });

    // Tick once: only ArrowDown should be processed
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(result.current.direction).toBe('DOWN');

    // Tick again: ArrowLeft should be processed now
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(result.current.direction).toBe('LEFT');
  });

  it('should toggle pause state on space bar press', () => {
    const { result } = renderHook(() => useGameEngine(), { wrapper });

    expect(result.current.isPaused).toBe(true);

    act(() => {
      result.current.handleKeyPress(' '); // Space bar
    });

    expect(result.current.isPaused).toBe(false);

    act(() => {
      result.current.handleKeyPress(' '); // Space bar again
    });

    expect(result.current.isPaused).toBe(true);
  });

  it('should increase score and grow snake when food is eaten', () => {
    const { result } = renderHook(() => useGameEngine(), { wrapper });

    act(() => {
      result.current.startGame();
    });

    // Food is initially at { x: 14, y: 10 }. Head is at { x: 10, y: 10 }.
    // It will take 4 ticks moving RIGHT to eat the first food.
    expect(result.current.snake.length).toBe(1);
    expect(result.current.score).toBe(0);

    // Tick 1 -> {x: 11, y: 10}
    act(() => {
      vi.advanceTimersByTime(150);
    });
    // Tick 2 -> {x: 12, y: 10}
    act(() => {
      vi.advanceTimersByTime(150);
    });
    // Tick 3 -> {x: 13, y: 10}
    act(() => {
      vi.advanceTimersByTime(150);
    });
    
    expect(result.current.snake.length).toBe(1);
    expect(result.current.score).toBe(0);

    // Tick 4 -> {x: 14, y: 10} (eats first food)
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(result.current.score).toBe(1);
    expect(result.current.snake.length).toBe(2);

    // Mocked generateRandomFoodPosition returned { x: 15, y: 10 } for next food.
    // Tick 5 -> {x: 15, y: 10} (eats second food)
    act(() => {
      vi.advanceTimersByTime(150);
    });

    expect(result.current.score).toBe(2);
    expect(result.current.snake.length).toBe(3);
  });

  it('should reset snake length to 1 and auto-start on resetGame', () => {
    const { result } = renderHook(() => useGameEngine(), { wrapper });

    act(() => {
      result.current.startGame();
    });

    // Make the snake grow
    act(() => {
      vi.advanceTimersByTime(600); // 4 ticks to eat food
    });
    expect(result.current.snake.length).toBe(2);

    // Trigger resetGame
    act(() => {
      result.current.resetGame();
    });

    // Should immediately be unpaused (auto-started) and length reset to 1
    expect(result.current.snake.length).toBe(1);
    expect(result.current.isPaused).toBe(false);
    expect(result.current.score).toBe(0);
    expect(result.current.hasStarted).toBe(true);
  });
});
