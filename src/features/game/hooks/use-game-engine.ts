import { useState, useEffect, useRef } from 'react';
import type { Coordinate, Direction, GameStatus, LeaderboardEntry } from '../../../types';
import { useSettings } from '../../../context/SettingsContext';
import { useAudio } from '../../../context/audio-context';
import { useUserSession } from '../../../context/UserSessionContext';
import { checkWallCollision, checkSelfCollision } from '../utils/collision';
import { generateRandomFoodPosition } from '../utils/coordinate';
import { getNextDirection, isValidDirectionChange } from '../utils/input-queue';
import { LeaderboardService } from '../../../services/leaderboard';
import { logger } from '../../../utils/logger';
import { announceMessage } from '../../../components/aria-announcer';
import confetti from 'canvas-confetti';

const ACTIVE_GAME_KEY = 'snake_v1_active_state';
const BOARD_SIZE = { width: 20, height: 20 };

export const useGameEngine = () => {
  const { settings } = useSettings();
  const { playEffect } = useAudio();
  const { state: sessionState } = useUserSession();

  // React UI States (infrequent updates)
  const [score, setScoreState] = useState(0);
  const [speedLevel, setSpeedLevelState] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [highScore, setHighScoreState] = useState(0);
  const [isNewHighScore, setIsNewHighScoreState] = useState(false);
  const [isCheatActive, setIsCheatActive] = useState(false);
  const [gameTimeSeconds, setGameTimeSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  // Trigger state to force a re-render of coordinate-dependent GameBoard
  const [renderTick, setRenderTick] = useState(0);

  // Increments each time food is eaten; drives the "eat" burst animation on the board
  const [eatPulse, setEatPulse] = useState(0);

  // Live tick duration (ms) mirrored to state so the board can sync its glide
  const [tickMs, setTickMs] = useState(150);

  // Refs for tracking mutable states inside game tick closure
  const scoreRef = useRef(0);
  const speedLevelRef = useRef(1);
  const highScoreRef = useRef(0);
  const isNewHighScoreRef = useRef(false);
  const settingsRef = useRef(settings);
  const sessionStateRef = useRef(sessionState);

  // Sync settings and session state refs
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    sessionStateRef.current = sessionState;
  }, [sessionState]);

  // Sync wrappers to update both state and ref
  const setScore = (val: number) => {
    scoreRef.current = val;
    setScoreState(val);
  };

  const setSpeedLevel = (val: number) => {
    speedLevelRef.current = val;
    setSpeedLevelState(val);
  };

  const setHighScore = (val: number) => {
    highScoreRef.current = val;
    setHighScoreState(val);
  };

  const setIsNewHighScore = (val: boolean) => {
    isNewHighScoreRef.current = val;
    setIsNewHighScoreState(val);
  };

  // Mutable High-Frequency Engine Refs (bypass React render loop)
  const snakeRef = useRef<Coordinate[]>([
    { x: 10, y: 10 },
  ]);
  const directionRef = useRef<Direction>('RIGHT');
  const inputQueueRef = useRef<Direction[]>([]);
  const foodRef = useRef<Coordinate>({ x: 14, y: 10 });
  const speedMsRef = useRef<number>(150);
  const isCheatSessionRef = useRef<boolean>(false);
  const loopTimerRef = useRef<number | null>(null);
  const timeStartedRef = useRef<number>(0);
  const totalDurationRef = useRef<number>(0);

  // Load high score on mount
  useEffect(() => {
    const fetchHighScore = async () => {
      try {
        const scores = await LeaderboardService.getTopScores(1);
        if (scores.length > 0) {
          setHighScore(scores[0].score);
        }
      } catch (e) {
        logger.error('Failed to fetch high score on mount', e);
      }
    };
    fetchHighScore();
  }, [isGameOver]);

  // Sync active cheat states to ref and status
  useEffect(() => {
    if (settings.cheats.isInvincible || settings.cheats.speedOverride !== null || settings.cheats.instantScoreBoost > 0) {
      isCheatSessionRef.current = true;
      setIsCheatActive(true);
    }
  }, [settings.cheats]);

  // Handle developer instant score boost cheat
  useEffect(() => {
    if (settings.cheats.instantScoreBoost > 0) {
      const boostVal = settings.cheats.instantScoreBoost;
      const newScore = scoreRef.current + boostVal;
      setScore(newScore);
      if (newScore > highScoreRef.current && highScoreRef.current > 0) {
        setIsNewHighScore(true);
      }
      // Reset boost configuration key
      logger.info(`Cheat used: Instant score boost of +${boostVal}`);
    }
  }, [settings.cheats.instantScoreBoost]);

  // Load saved state on mount (active game recovery)
  useEffect(() => {
    try {
      // Check for query parameter purge=true to clear saved states
      const query = new URLSearchParams(window.location.search);
      if (query.get('purge') === 'true') {
        localStorage.removeItem(ACTIVE_GAME_KEY);
        logger.info('Auto-save state purged via URL parameter.');
        // Clean the URL search parameter
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      const saved = localStorage.getItem(ACTIVE_GAME_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.snake)) {
          snakeRef.current = parsed.snake;
          directionRef.current = parsed.direction || 'RIGHT';
          inputQueueRef.current = parsed.directionQueue || [];
          foodRef.current = parsed.food;
          speedMsRef.current = parsed.speed || 150;
          isCheatSessionRef.current = parsed.isInvincible || parsed.isCheat || false;
          
          setScore(parsed.score || 0);
          setSpeedLevel(Math.floor((150 - speedMsRef.current) / 10) + 1);
          setIsCheatActive(isCheatSessionRef.current);
          setIsPaused(true); // Always restore paused for safety
          setRenderTick((t) => t + 1);
          logger.info('Active game session recovered successfully.');
          announceMessage('Game session restored. Press Space to unpause.');
        }
      }
    } catch (e) {
      logger.error('ERR_GAME_STATE_CORRUPT_003: Failed to recover active game state', e);
      localStorage.removeItem(ACTIVE_GAME_KEY);
    }
  }, []);

  // Save state on change or before tab close
  const saveActiveState = () => {
    if (isGameOver) {
      localStorage.removeItem(ACTIVE_GAME_KEY);
      return;
    }
    
    const statePayload = {
      boardSize: BOARD_SIZE,
      snake: snakeRef.current,
      direction: directionRef.current,
      directionQueue: inputQueueRef.current,
      food: foodRef.current,
      score: scoreRef.current,
      speed: speedMsRef.current,
      isPaused: true, // Save as paused
      isInvincible: settingsRef.current.cheats.isInvincible,
      isCheat: isCheatSessionRef.current,
      lastUpdated: new Date().toISOString(),
    };

    try {
      localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(statePayload));
    } catch (e) {
      logger.warn('Failed to auto-save active game state (likely full quota)', { error: String(e) });
    }
  };

  // Sync state to local storage when paused or score changes
  useEffect(() => {
    if (score > 0 || !isPaused) {
      saveActiveState();
    }
  }, [score, isPaused, isGameOver]);

  // Setup interval for timing game session duration
  useEffect(() => {
    let timer: number | null = null;
    if (!isPaused && !isGameOver) {
      timer = window.setInterval(() => {
        setGameTimeSeconds((t) => t + 1);
        totalDurationRef.current += 1;
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPaused, isGameOver]);

  // Main Loop Game Tick
  const gameTick = () => {
    if (isPaused || isGameOver) return;

    // 1. Process Direction queue
    const { nextDirection, updatedQueue } = getNextDirection(
      directionRef.current,
      inputQueueRef.current
    );
    directionRef.current = nextDirection;
    inputQueueRef.current = updatedQueue;

    // 2. Compute next head position
    const head = snakeRef.current[0];
    let newHead = { ...head };

    switch (directionRef.current) {
      case 'UP':
        newHead.y -= 1;
        break;
      case 'DOWN':
        newHead.y += 1;
        break;
      case 'LEFT':
        newHead.x -= 1;
        break;
      case 'RIGHT':
        newHead.x += 1;
        break;
    }

    // 3. Wall wrap-around: walls are no longer fatal. The snake passes through
    // an edge and re-enters from the opposite side.
    if (checkWallCollision(newHead, BOARD_SIZE)) {
      newHead.x = (newHead.x + BOARD_SIZE.width) % BOARD_SIZE.width;
      newHead.y = (newHead.y + BOARD_SIZE.height) % BOARD_SIZE.height;
    }

    // Self-collision is still fatal (unless invincibility cheat is active).
    // Checked against the wrapped head so re-entry onto the body still counts.
    const isSelfCollision = checkSelfCollision(newHead, snakeRef.current);
    if (isSelfCollision && !settingsRef.current.cheats.isInvincible) {
      handleGameOver('SELF_COLLISION');
      return;
    }

    // 4. Movement: Add new head
    const newSnake = [newHead, ...snakeRef.current];

    // 5. Check if food is eaten
    if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
      playEffect('eat');

      // Pulse the board's eat animation
      setEatPulse((p) => p + 1);

      // Grow: keep tail segment. Calculate score (1 point per food)
      const newScore = scoreRef.current + 1;
      setScore(newScore);

      if (newScore > highScoreRef.current) {
        if (!isNewHighScoreRef.current && highScoreRef.current > 0) {
          setIsNewHighScore(true);
          playEffect('achievement');
          confetti({ particleCount: 80, spread: 60, origin: { y: 0.8 } });
          announceMessage('New High Score Achieved!');
        }
        setHighScore(newScore);
      }

      // Speed Scaling: decrement interval by 10ms for every 5 points (equivalent to 5 food items eaten)
      const currentLevel = Math.floor(newScore / 5) + 1;
      const calculatedSpeed = Math.max(50, 150 - (currentLevel - 1) * 10);
      
      if (currentLevel > speedLevelRef.current) {
        setSpeedLevel(currentLevel);
        playEffect('level-up');
        announceMessage(`Level Up! Speed level ${currentLevel}.`);
      }

      // Update speed ref
      speedMsRef.current = settingsRef.current.cheats.speedOverride !== null 
        ? settingsRef.current.cheats.speedOverride 
        : calculatedSpeed;

      // Spawn next food position
      foodRef.current = generateRandomFoodPosition(newSnake, BOARD_SIZE);
      snakeRef.current = newSnake;
    } else {
      // Ordinary move: pop tail
      newSnake.pop();
      snakeRef.current = newSnake;
    }

    // Force React render of coordinates
    setRenderTick((t) => t + 1);

    // Reschedule loop based on ref speed (handles dynamic speed adjustments mid-game)
    setupLoop();
  };

  const setupLoop = () => {
    clearLoop();
    if (isPaused || isGameOver) return;
    
    const interval = settingsRef.current.cheats.speedOverride !== null
      ? settingsRef.current.cheats.speedOverride
      : speedMsRef.current;

    setTickMs(interval);
    loopTimerRef.current = window.setTimeout(gameTick, interval);
  };

  const clearLoop = () => {
    if (loopTimerRef.current !== null) {
      window.clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  };

  // Setup loop effect when states change
  useEffect(() => {
    setupLoop();
    return clearLoop;
  }, [isPaused, isGameOver, settings.cheats.speedOverride]);

  const handleGameOver = async (reason: 'WALL_COLLISION' | 'SELF_COLLISION') => {
    setIsGameOver(true);
    setIsPaused(true);
    clearLoop();
    localStorage.removeItem(ACTIVE_GAME_KEY);
    
    playEffect('crash');
    logger.info(`Game Over! Reason: ${reason}, Score: ${scoreRef.current}`, { score: scoreRef.current, reason });
    announceMessage(`Game Over. Your final score is ${scoreRef.current}.`);

    // Submit score to local leaderboard (unless cheat mode is active)
    if (scoreRef.current > 0 && sessionStateRef.current.nickname) {
      try {
        const qualified = await LeaderboardService.submitScore(
          sessionStateRef.current.nickname,
          scoreRef.current,
          speedLevelRef.current,
          isCheatSessionRef.current
        );
        if (qualified) {
          logger.info(`Score of ${scoreRef.current} by ${sessionStateRef.current.nickname} qualified for the Top 10 leaderboard!`);
          announceMessage(`Congratulations! New high score of ${scoreRef.current} achieved on the leaderboard!`);
        }
      } catch (e) {
        logger.error('Failed to submit high score', e);
      }
    }
  };

  // Actions
  const startGame = () => {
    setIsPaused(false);
    setHasStarted(true);
    timeStartedRef.current = Date.now();
    announceMessage('Game started. Use arrow keys to move.');
  };

  const pauseGame = () => {
    setIsPaused(true);
    clearLoop();
    saveActiveState();
    announceMessage('Game paused.');
  };

  const resumeGame = () => {
    setIsPaused(false);
    announceMessage('Game resumed.');
  };

  const resetGame = () => {
    // Hard reset coordinates and variables
    snakeRef.current = [
      { x: 10, y: 10 },
    ];
    directionRef.current = 'RIGHT';
    inputQueueRef.current = [];
    foodRef.current = { x: 14, y: 10 };
    speedMsRef.current = 150;
    isCheatSessionRef.current = settingsRef.current.cheats.isInvincible || settingsRef.current.cheats.speedOverride !== null || settingsRef.current.cheats.instantScoreBoost > 0;
    
    setScore(0);
    setSpeedLevel(1);
    setIsGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setIsNewHighScore(false);
    setIsCheatActive(isCheatSessionRef.current);
    setGameTimeSeconds(0);
    totalDurationRef.current = 0;
    setRenderTick((t) => t + 1);
    
    localStorage.removeItem(ACTIVE_GAME_KEY);
    clearLoop();
    announceMessage('Game restarted.');
  };

  const pushInputDirection = (dir: Direction) => {
    if (isPaused || isGameOver) return;
    
    // Add direction key to queue
    const lastQueued = inputQueueRef.current[inputQueueRef.current.length - 1] || directionRef.current;
    
    if (isValidDirectionChange(lastQueued, dir)) {
      inputQueueRef.current.push(dir);
    }
  };

  const handleKeyPress = (key: string) => {
    // Handle pause shortcut
    if (key === ' ' || key.toLowerCase() === 'p') {
      if (isGameOver) {
        resetGame();
        return;
      }
      if (isPaused) {
        startGame();
      } else {
        pauseGame();
      }
      return;
    }

    // Direction mapping
    let mappedDir: Direction | null = null;
    switch (key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        mappedDir = 'UP';
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        mappedDir = 'DOWN';
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        mappedDir = 'LEFT';
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        mappedDir = 'RIGHT';
        break;
    }

    if (mappedDir) {
      pushInputDirection(mappedDir);
    }
  };

  return {
    // States
    score,
    speedLevel,
    isGameOver,
    isPaused,
    highScore,
    isNewHighScore,
    isCheatActive,
    gameTimeSeconds,
    hasStarted,
    eatPulse,
    tickMs,
    snake: snakeRef.current,
    food: foodRef.current,
    direction: directionRef.current,
    
    // Actions
    startGame,
    pauseGame,
    resumeGame,
    resetGame,
    handleKeyPress,
    pushInputDirection,
  };
};
