import { Component, type ErrorInfo, type ReactNode } from 'react';
import { logger } from '../utils/logger';
import { Button } from './ui/button';
import { Card } from './ui/card';

// ==========================================
// 1. AppErrorBoundary (Full Page Crash)
// ==========================================
interface AppProps {
  children: ReactNode;
}

interface AppState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<AppProps, AppState> {
  public state: AppState = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): AppState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('ERR_CRITICAL_LOOP_008: Critical unhandled crash in application root', error, {
      componentStack: errorInfo.componentStack,
    });
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-game-background text-game-text-primary p-space-6 text-center select-none">
          <div className="max-w-md flex flex-col items-center gap-space-4">
            <span className="text-6xl" role="img" aria-label="Explosion">💥</span>
            <h1 className="text-3xl font-display font-bold text-game-error">Game Container Crashed</h1>
            <p className="text-base text-game-text-secondary leading-relaxed">
              An unexpected error occurred in the Retro Snake game container. Your score and session have been safely processed, but we need to reload the page to get you back in action.
            </p>
            <Button variant="primary" size="lg" onClick={this.handleReload}>
              Reload Application
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ==========================================
// 2. GamePlayErrorBoundary (Game Board Crash)
// ==========================================
interface GamePlayProps {
  children: ReactNode;
  currentScore: number;
  onRestart: () => void;
}

interface GamePlayState {
  hasError: boolean;
}

export class GamePlayErrorBoundary extends Component<GamePlayProps, GamePlayState> {
  public state: GamePlayState = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): GamePlayState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('ERR_CRITICAL_LOOP_008: Game loop crashed during active play', error, {
      scoreAtCrash: this.props.currentScore,
      componentStack: errorInfo.componentStack,
    });
  }

  private handleRestart = () => {
    this.setState({ hasError: false });
    this.props.onRestart();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-game-surface border border-game-error rounded-radius-lg p-space-6 text-center">
          <div className="flex flex-col items-center gap-space-3">
            <span className="text-4xl" role="img" aria-label="Error border">⚠️</span>
            <h2 className="text-xl font-bold text-game-error">Game Loop Interrupted</h2>
            <p className="text-sm text-game-text-secondary leading-normal max-w-xs">
              The physics engine encountered a collision math error. Your final score was preserved.
            </p>
            <div className="text-2xl font-mono font-bold text-game-primary my-space-2">
              Score: {this.props.currentScore}
            </div>
            <Button variant="secondary" onClick={this.handleRestart}>
              Restart Match
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ==========================================
// 3. LeaderboardErrorBoundary (Leaderboard Table Crash)
// ==========================================
interface LeaderboardProps {
  children: ReactNode;
  onReset: () => void;
}

interface LeaderboardStateProps {
  hasError: boolean;
}

export class LeaderboardErrorBoundary extends Component<LeaderboardProps, LeaderboardStateProps> {
  public state: LeaderboardStateProps = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): LeaderboardStateProps {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('ERR_STORAGE_READ_001: Leaderboard render crashed due to read/parse exception', error, {
      componentStack: errorInfo.componentStack,
    });
  }

  private handleReset = () => {
    if (confirm('Are you sure you want to clear and reset the local leaderboard? This action is irreversible.')) {
      this.setState({ hasError: false });
      this.props.onReset();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col gap-space-4">
          <Card className="border-game-error text-center py-space-6">
            <p className="text-base text-game-error font-medium mb-space-3">
              Leaderboard is temporarily unavailable.
            </p>
            <Button variant="danger" onClick={this.handleReset}>
              Clear & Reset Leaderboard
            </Button>
          </Card>
          
          {/* Placeholder table with 10 empty rows */}
          <div className="overflow-x-auto border border-game-border rounded-radius-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-game-background border-b border-game-border text-game-text-secondary text-xs uppercase font-mono">
                  <th className="px-space-4 py-space-2 text-center w-12">Rank</th>
                  <th className="px-space-4 py-space-2">Name</th>
                  <th className="px-space-4 py-space-2 text-right">Score</th>
                  <th className="px-space-4 py-space-2 text-right">Speed</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 10 }).map((_, idx) => (
                  <tr key={idx} className="border-b border-game-border opacity-30 select-none">
                    <td className="px-space-4 py-space-3 text-center text-xs font-mono">{idx + 1}</td>
                    <td className="px-space-4 py-space-3 font-mono">---</td>
                    <td className="px-space-4 py-space-3 text-right font-mono">--</td>
                    <td className="px-space-4 py-space-3 text-right font-mono">--</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
