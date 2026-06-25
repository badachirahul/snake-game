import React, { useEffect, useRef, useState } from 'react';
import type { Coordinate, Direction } from '../../../types';

interface GameBoardProps {
  snake: Coordinate[];
  food: Coordinate;
  direction: Direction;
  /** Increments each time food is eaten; triggers the eat burst on the head. */
  eatPulse?: number;
  /** Current tick duration (ms); the snake glides over exactly this long. */
  tickMs?: number;
  gridSize?: number;
}

// Google-Snake inspired palette (intentionally fixed, not theme-driven).
const COLORS = {
  turfLight: '#aad751',
  turfDark: '#a2d149',
  snake: '#4a72e8',
  mouth: '#23356f',
  apple: '#e8472b',
  appleShade: '#c5341f',
  leaf: '#63ad3f',
  stem: '#7a4a1e',
} as const;

// Thickness of the snake body as a fraction of one cell.
const BODY = 0.84;

// Rotate the canonical (facing-UP) face so its "front" points along travel.
const FACE_ROTATION: Record<Direction, number> = {
  UP: 0,
  RIGHT: 90,
  DOWN: 180,
  LEFT: -90,
};

type Pt = { x: number; y: number };

const DIR_VEC: Record<Direction, Pt> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
const wrapped = (a: Coordinate, b: Coordinate) =>
  Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1;
// One-cell step from `to` back toward `from` taking the short (wrapped) path.
const wrapStep = (d: number) => (d > 1 ? -1 : d < -1 ? 1 : d);

interface Geom {
  runs: string[][]; // each run = list of "x,y" SVG points
  hx: number; // head x (cell units, may be fractional during a glide)
  hy: number;
}

/**
 * Builds the snake geometry at animation progress `t` (0..1) between the
 * previous tick (`from`) and the current tick (`to`). The head glides forward
 * and, unless the snake grew this tick, the tail retracts — producing smooth,
 * continuous motion. Points are split into runs at wall-wrap jumps so the
 * stroke never draws a line straight across the board.
 */
function buildGeom(from: Coordinate[], to: Coordinate[], t: number, growing: boolean, dir: Direction): Geom {
  if (to.length === 0) return { runs: [], hx: 0, hy: 0 };
  const from0 = from[0] ?? to[0];

  // Head glide. On a wall-wrap the head slides in from just off the entry edge
  // (along travel direction) rather than snapping, so it passes through smoothly.
  const v = DIR_VEC[dir];
  const head: Pt = wrapped(to[0], from0)
    ? lerpPt({ x: to[0].x - v.x, y: to[0].y - v.y }, to[0], t)
    : lerpPt(from0, to[0], t);

  const pts: Pt[] = [head];

  // Stable spine: keep the old body cells (all of them while growing, all but
  // the receding tail otherwise).
  const spineEnd = growing ? from.length : Math.max(0, from.length - 1);
  for (let i = 0; i < spineEnd; i++) pts.push({ x: from[i].x, y: from[i].y });

  // Retracting tail tip — also glides off the exit edge across a wrap.
  if (!growing && from.length >= 2) {
    const last = from[from.length - 1];
    const before = from[from.length - 2];
    const target: Pt = wrapped(last, before)
      ? { x: last.x + wrapStep(before.x - last.x), y: last.y + wrapStep(before.y - last.y) }
      : { x: before.x, y: before.y };
    pts.push(lerpPt(last, target, t));
  }

  // Split into runs wherever two consecutive points are non-adjacent (a wrap).
  const runs: string[][] = [];
  let cur: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    if (i > 0 && Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y) > 1.5) {
      runs.push(cur);
      cur = [];
    }
    cur.push(`${pts[i].x + 0.5},${pts[i].y + 0.5}`);
  }
  if (cur.length) runs.push(cur);

  return { runs, hx: head.x, hy: head.y };
}

export const GameBoard: React.FC<GameBoardProps> = ({
  snake,
  food,
  direction,
  eatPulse = 0,
  tickMs = 150,
  gridSize = 20,
}) => {
  const c = 100 / gridSize;

  // Animation source/target snapshots and the running RAF handle.
  const animRef = useRef({ from: snake, to: snake, start: 0, dur: tickMs, growing: false, dir: direction });
  const rafRef = useRef<number | undefined>(undefined);
  const [geom, setGeom] = useState<Geom>(() => buildGeom(snake, snake, 1, false, direction));

  // Kick off a glide whenever the engine advances a tick (new snake array).
  useEffect(() => {
    const prevTo = animRef.current.to;
    const head = snake[0];
    const pHead = prevTo[0];

    // A normal tick moves the head one cell (or wraps) and shifts the body, so
    // the new second segment is the old head. Anything else (restore, reset,
    // first mount) is discontinuous and must snap instead of glide.
    const headStep =
      !!head &&
      !!pHead &&
      (Math.abs(head.x - pHead.x) + Math.abs(head.y - pHead.y) === 1 || wrapped(head, pHead));
    const bodyShifted =
      snake.length <= 1 || !pHead || (!!snake[1] && snake[1].x === pHead.x && snake[1].y === pHead.y);

    if (!headStep || !bodyShifted) {
      animRef.current = { from: snake, to: snake, start: performance.now(), dur: Math.max(1, tickMs), growing: false, dir: direction };
      setGeom(buildGeom(snake, snake, 1, false, direction));
      return;
    }

    animRef.current = {
      from: prevTo,
      to: snake,
      start: performance.now(),
      dur: Math.max(1, tickMs),
      growing: snake.length > prevTo.length,
      dir: direction,
    };

    const loop = () => {
      const a = animRef.current;
      const t = Math.min(1, (performance.now() - a.start) / a.dur);
      setGeom(buildGeom(a.from, a.to, t, a.growing, a.dir));
      rafRef.current = t < 1 ? requestAnimationFrame(loop) : undefined;
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [snake, tickMs]);

  const distToFood = Math.abs(food.x - geom.hx) + Math.abs(food.y - geom.hy);
  const mouthOpen = distToFood > 0.2 && distToFood <= 3;

  return (
    <div
      data-testid="game-board"
      className="relative w-full aspect-square overflow-hidden rounded-radius-lg shadow-shadow-2 select-none focus:outline-none focus:ring-2 focus:ring-game-accent focus:ring-offset-2"
      role="application"
      aria-label="Snake Game Board"
      aria-describedby="game-instructions"
    >
      <Turf gridSize={gridSize} />

      {/* Snake body: smooth round-jointed stroke, one polyline per run */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        preserveAspectRatio="none"
        aria-hidden
      >
        {geom.runs.map((run, i) =>
          run.length === 1 ? (
            <circle
              key={i}
              cx={parseFloat(run[0].split(',')[0])}
              cy={parseFloat(run[0].split(',')[1])}
              r={BODY / 2}
              fill={COLORS.snake}
            />
          ) : (
            <polyline
              key={i}
              points={run.join(' ')}
              fill="none"
              stroke={COLORS.snake}
              strokeWidth={BODY}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        )}
        <circle cx={geom.hx + 0.5} cy={geom.hy + 0.5} r={0.48} fill={COLORS.snake} />
      </svg>

      {/* Head face overlay (eyes + mouth), follows the gliding head */}
      <div
        className="absolute"
        style={{
          left: `${geom.hx * c}%`,
          top: `${geom.hy * c}%`,
          width: `${c}%`,
          height: `${c}%`,
          zIndex: 2,
        }}
      >
        {eatPulse > 0 && (
          <span
            key={eatPulse}
            className="absolute inset-0 rounded-full animate-eat-ring pointer-events-none"
            style={{ border: '2px solid rgba(255,255,255,0.85)' }}
          />
        )}

        <div className="absolute inset-0" style={{ transform: `rotate(${FACE_ROTATION[direction]}deg)` }}>
          {mouthOpen && (
            <div
              className="absolute"
              style={{
                top: '-8%',
                left: '22%',
                width: '56%',
                height: '46%',
                backgroundColor: COLORS.mouth,
                borderRadius: '45% 45% 60% 60%',
              }}
            />
          )}
          <Eye style={{ top: '34%', left: '17%' }} />
          <Eye style={{ top: '34%', right: '17%' }} />
        </div>
      </div>

      {/* Apple */}
      <div
        className="absolute"
        style={{
          left: `${food.x * c}%`,
          top: `${food.y * c}%`,
          width: `${c}%`,
          height: `${c}%`,
        }}
        aria-hidden
      >
        <div className="relative flex h-full w-full items-center justify-center animate-food-bob">
          <div
            className="absolute"
            style={{
              top: '6%',
              left: '50%',
              width: '7%',
              height: '26%',
              backgroundColor: COLORS.stem,
              borderRadius: '40%',
              transform: 'rotate(14deg)',
            }}
          />
          <div
            className="absolute"
            style={{
              top: '10%',
              left: '54%',
              width: '30%',
              height: '20%',
              backgroundColor: COLORS.leaf,
              borderRadius: '0 70% 0 70%',
              transform: 'rotate(-20deg)',
            }}
          />
          <div
            className="relative rounded-full"
            style={{
              width: '80%',
              height: '80%',
              marginTop: '12%',
              backgroundColor: COLORS.apple,
              boxShadow: `inset -3px -3px 0 0 ${COLORS.appleShade}66`,
            }}
          >
            <div
              className="absolute rounded-full"
              style={{
                top: '16%',
                left: '18%',
                width: '24%',
                height: '24%',
                backgroundColor: 'rgba(255,255,255,0.6)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Static checkerboard turf — memoized so the per-frame snake updates don't
// re-render the grid of cells.
const Turf = React.memo<{ gridSize: number }>(({ gridSize }) => {
  const cells: Coordinate[] = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      cells.push({ x, y });
    }
  }
  return (
    <div
      className="absolute inset-0 grid"
      style={{
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        gridTemplateRows: `repeat(${gridSize}, 1fr)`,
      }}
      aria-hidden
    >
      {cells.map((cell) => (
        <div
          key={`${cell.x}-${cell.y}`}
          style={{
            backgroundColor: (cell.x + cell.y) % 2 === 0 ? COLORS.turfLight : COLORS.turfDark,
          }}
        />
      ))}
    </div>
  );
});
Turf.displayName = 'Turf';

const Eye: React.FC<{ style: React.CSSProperties }> = ({ style }) => (
  <div
    className="absolute flex items-center justify-center rounded-full bg-white"
    style={{ width: '24%', height: '24%', ...style }}
  >
    <div
      className="rounded-full"
      style={{ width: '42%', height: '42%', marginTop: '-8%', backgroundColor: '#1f2937' }}
    />
  </div>
);

export default GameBoard;
