import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserSession } from '../context/UserSessionContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useAudio } from '../context/audio-context';
import { Trophy, Settings, PlayCircle, LogOut } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { state, clearSession } = useUserSession();
  const { playEffect } = useAudio();
  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    playEffect('click');
    navigate(path);
  };

  const handleLogout = () => {
    playEffect('click');
    if (confirm('Are you sure you want to log out? This will reset your nickname but preserve high scores.')) {
      clearSession();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-space-4 min-h-[65vh] select-none">
      <div className="w-full max-w-md flex flex-col gap-space-6">
        {/* Splash header */}
        <div className="flex flex-col items-center text-center gap-space-2 mb-space-2">
          <span className="text-6xl animate-bounce duration-1000" role="img" aria-label="Snake animation logo">🐍</span>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold tracking-tight text-game-primary drop-shadow-sm">
            RETRO SNAKE
          </h1>
          <p className="text-base text-game-text-secondary">
            Welcome back, <span className="font-semibold text-game-accent">{state.nickname}</span>!
          </p>
        </div>

        {/* Menu Options Grid */}
        <div className="flex flex-col gap-space-3">
          <Card
            onClick={() => handleNavigate('/play/classic')}
            className="flex items-center gap-space-4 border-game-primary/30 hover:border-game-primary bg-game-surface hover:bg-game-primary/5 active:scale-98 transition-all p-space-4"
          >
            <div className="h-12 w-12 rounded-radius-md bg-game-primary/10 text-game-primary flex items-center justify-center">
              <PlayCircle size={28} />
            </div>
            <div className="text-left flex-1">
              <h2 className="text-lg font-bold text-game-text-primary">Play Game</h2>
              <p className="text-xs text-game-text-secondary leading-normal">
                Classic 20x20 speed scaling arcade mode.
              </p>
            </div>
          </Card>

          <Card
            onClick={() => handleNavigate('/leaderboard')}
            className="flex items-center gap-space-4 border-game-accent/30 hover:border-game-accent bg-game-surface hover:bg-game-accent/5 active:scale-98 transition-all p-space-4"
          >
            <div className="h-12 w-12 rounded-radius-md bg-game-accent/10 text-game-accent flex items-center justify-center">
              <Trophy size={28} />
            </div>
            <div className="text-left flex-1">
              <h2 className="text-lg font-bold text-game-text-primary">Leaderboard</h2>
              <p className="text-xs text-game-text-secondary leading-normal">
                View top persistent local player scores.
              </p>
            </div>
          </Card>

          <Card
            onClick={() => handleNavigate('/settings')}
            className="flex items-center gap-space-4 border-game-border bg-game-surface hover:bg-game-background active:scale-98 transition-all p-space-4"
          >
            <div className="h-12 w-12 rounded-radius-md bg-game-border text-game-text-secondary flex items-center justify-center">
              <Settings size={28} />
            </div>
            <div className="text-left flex-1">
              <h2 className="text-lg font-bold text-game-text-primary">Settings</h2>
              <p className="text-xs text-game-text-secondary leading-normal">
                Adjust sound volume, themes, and developer options.
              </p>
            </div>
          </Card>
        </div>

        {/* Change nickname button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="self-center flex items-center gap-space-2 text-game-text-disabled hover:text-game-error transition-colors mt-space-2"
        >
          <LogOut size={14} />
          <span>Switch Nickname</span>
        </Button>
      </div>
    </div>
  );
};
export default HomePage;
