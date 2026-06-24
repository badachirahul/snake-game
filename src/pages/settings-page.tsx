import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { useUserSession } from '../context/UserSessionContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Toggle } from '../components/ui/toggle';
import { Select } from '../components/ui/select';
import { Input } from '../components/ui/input';
import { useAudio } from '../context/audio-context';
import { ArrowLeft, Volume2, Shield, Eye, Trash2, KeyRound } from 'lucide-react';
import { logger } from '../utils/logger';

export const SettingsPage: React.FC = () => {
  const { settings, updateSetting, resetSettings } = useSettings();
  const { state: sessionState, elevateToDeveloper, clearSession } = useUserSession();
  const { playEffect } = useAudio();
  const navigate = useNavigate();

  // Local state for dev passcode validation
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | undefined>(undefined);

  const handleGoBack = () => {
    playEffect('click');
    navigate('/');
  };

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playEffect('click');

    if (passcode === 'SNAKEDEV2026') {
      const success = elevateToDeveloper();
      if (success) {
        setPasscode('');
        setPasscodeError(undefined);
        // Play click sound and alert success
        playEffect('achievement');
        alert('Developer Mode Unlocked! Cheats menu enabled in play overlays.');
        logger.info('Developer mode successfully authenticated via passcode.');
      }
    } else {
      setPasscodeError('ERR_DEV_MODE_AUTH_007: The passcode entered is incorrect.');
      logger.warn('Failed developer mode passcode attempt.');
    }
  };

  const handleClearAllData = () => {
    playEffect('click');
    const msg = 'WARNING: This will permanently wipe all local leaderboards, settings preferences, active game sessions, and player profiles. This action is irreversible.\n\nType "RESET" to confirm:';
    const confirmation = prompt(msg);
    if (confirmation === 'RESET') {
      resetSettings();
      clearSession();
      alert('All local profile settings, history, and active sessions have been wiped.');
    } else {
      logger.info('Profile wipe sequence aborted by user.');
    }
  };

  const isDev = sessionState.role === 'developer';

  return (
    <div className="flex flex-col w-full max-w-lg mx-auto gap-space-4 select-none p-space-2 animate-fade-in duration-200">
      {/* Header controls */}
      <div className="flex items-center gap-space-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleGoBack}
          className="flex items-center gap-space-2 text-game-text-secondary hover:text-game-text-primary border border-game-border bg-game-surface"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </Button>
        <h1 className="text-xl md:text-2xl font-display font-bold text-game-text-primary">
          Game Settings
        </h1>
      </div>

      <div className="flex flex-col gap-space-4">
        {/* Section 1: Audio */}
        <Card className="flex flex-col gap-space-4 bg-game-surface border border-game-border shadow-shadow-1">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <Volume2 size={18} className="text-game-primary" />
            <span>Audio & Volume</span>
          </h2>
          
          <Toggle
            id="soundMuted"
            label="Mute Audio Effects"
            checked={settings.soundMuted}
            onChange={(val) => updateSetting('soundMuted', val)}
          />

          <div className="flex flex-col gap-space-1 w-full text-left">
            <div className="flex justify-between items-center text-sm font-medium text-game-text-secondary">
              <label htmlFor="soundVolume">Volume Level</label>
              <span>{Math.round(settings.soundVolume * 100)}%</span>
            </div>
            <input
              id="soundVolume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.soundVolume}
              onChange={(e) => updateSetting('soundVolume', parseFloat(e.target.value))}
              disabled={settings.soundMuted}
              className="w-full h-2 bg-game-border rounded-lg appearance-none cursor-pointer accent-game-primary disabled:opacity-30 disabled:cursor-not-allowed"
            />
          </div>
        </Card>

        {/* Section 2: Visual & Controls */}
        <Card className="flex flex-col gap-space-4 bg-game-surface border border-game-border shadow-shadow-1">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <Eye size={18} className="text-game-accent" />
            <span>Visuals & Controls</span>
          </h2>

          <Select
            id="theme"
            label="Visual Skin / Theme"
            value={settings.theme}
            onChange={(val: any) => updateSetting('theme', val)}
            options={[
              { value: 'light', label: 'Minimalist Light' },
              { value: 'dark', label: 'Minimalist Dark' },
              { value: 'system', label: 'System Preferences' },
            ]}
          />

          <Select
            id="controlType"
            label="Control Input Scheme"
            value={settings.controlType}
            onChange={(val: any) => updateSetting('controlType', val)}
            options={[
              { value: 'keyboard', label: 'Keyboard (Arrow keys / WASD)' },
              { value: 'swipe', label: 'Swipe gestures (Mobile zone)' },
            ]}
          />
        </Card>

        {/* Section 3: Developer / Passcode Unlock */}
        <Card className="flex flex-col gap-space-4 bg-game-surface border border-game-border shadow-shadow-1">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <Shield size={18} className="text-game-warning" />
            <span>Developer Mode Console</span>
          </h2>

          {isDev ? (
            <div className="flex flex-col gap-space-3 items-start text-left">
              <p className="text-xs text-game-text-secondary leading-normal">
                Developer role elevated. You can configure and toggle QA Cheats (Invincibility, Score Boosts, custom Tick rate sliders) directly in the Developer Console.
              </p>
              <Button
                variant="accent"
                size="md"
                onClick={() => {
                  playEffect('click');
                  navigate('/settings/developer');
                }}
                className="w-full flex items-center justify-center gap-2 font-semibold"
              >
                <KeyRound size={16} />
                <span>Open Developer Console</span>
              </Button>
            </div>
          ) : (
            <form onSubmit={handlePasscodeSubmit} className="flex flex-col gap-space-3">
              <Input
                id="dev-passcode"
                label="Enter Dev Passcode"
                value={passcode}
                onChange={(val) => {
                  setPasscode(val);
                  if (passcodeError) setPasscodeError(undefined);
                }}
                placeholder="SNAKEDEV••••"
                maxLength={20}
                error={passcodeError}
              />
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="w-full border border-game-border hover:bg-game-background"
              >
                Unlock QA Cheats
              </Button>
            </form>
          )}
        </Card>

        {/* Section 4: Storage Reset */}
        <Card className="flex flex-col gap-space-3 bg-game-surface border border-game-border shadow-shadow-1 text-left">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <Trash2 size={18} className="text-game-error" />
            <span>Local Storage Reset</span>
          </h2>
          <p className="text-xs text-game-text-secondary leading-relaxed">
            Irreversibly delete your local player session details, settings, and high score ranks on this browser container.
          </p>
          <Button
            variant="danger"
            size="md"
            onClick={handleClearAllData}
            className="w-full font-semibold mt-space-1 flex items-center justify-center gap-2"
          >
            <Trash2 size={16} />
            <span>Reset Profile & Clear Data</span>
          </Button>
        </Card>
      </div>
    </div>
  );
};
export default SettingsPage;
