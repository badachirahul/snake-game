import React, { useState } from 'react';
import { useUserSession } from '../context/UserSessionContext';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useAudio } from '../context/audio-context';

export const WelcomePage: React.FC = () => {
  const { setNickname } = useUserSession();
  const { playEffect } = useAudio();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playEffect('click');

    const trimmed = name.trim();
    if (!trimmed) {
      setError('Nickname cannot be empty.');
      return;
    }

    // Alphanumeric + spaces validation
    const alphanumericRegex = /^[a-zA-Z0-9 ]+$/;
    if (!alphanumericRegex.test(trimmed)) {
      setError('Nickname must contain only letters, numbers, and spaces.');
      return;
    }

    if (trimmed.length < 2 || trimmed.length > 15) {
      setError('Nickname must be between 2 and 15 characters.');
      return;
    }

    setError(undefined);
    setNickname(trimmed);
  };

  return (
    <div className="flex flex-col items-center justify-center p-space-4 min-h-[60vh] select-none">
      <Card className="w-full max-w-sm flex flex-col gap-space-5 p-space-6 shadow-shadow-3 border border-game-border bg-game-surface">
        <div className="flex flex-col items-center text-center gap-space-2">
          <span className="text-5xl" role="img" aria-label="Snake logo">🐍</span>
          <h1 className="text-2xl font-display font-bold tracking-tight text-game-primary">
            Welcome to Retro Snake
          </h1>
          <p className="text-sm text-game-text-secondary leading-normal">
            Enter a local nickname to register your profile and track your high scores on the leaderboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-space-4">
          <Input
            id="nickname"
            label="Nickname"
            value={name}
            onChange={(val) => {
              setName(val);
              if (error) setError(undefined);
            }}
            placeholder="e.g. Gamer123"
            maxLength={15}
            error={error}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full text-base font-semibold"
          >
            Let's Play
          </Button>
        </form>
      </Card>
    </div>
  );
};
export default WelcomePage;
