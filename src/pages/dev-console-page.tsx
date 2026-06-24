import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Toggle } from '../components/ui/toggle';
import { ArrowLeft, ShieldAlert, Sparkles, Gauge } from 'lucide-react';
import { useAudio } from '../context/audio-context';
import { logger } from '../utils/logger';

export const DevConsolePage: React.FC = () => {
  const { settings, updateCheat, updateSetting } = useSettings();
  const { playEffect } = useAudio();
  const navigate = useNavigate();

  const handleGoBack = () => {
    playEffect('click');
    navigate('/settings');
  };

  const handleScoreBoost = () => {
    playEffect('achievement');
    // Set score boost multiplier or flat value, which will trigger score increments in the engine hook
    updateCheat('instantScoreBoost', 10);
    logger.info('GAME_CHEAT_DETECTED: Developer triggered instant score boost of +10 points.');
  };

  const toggleInvincibility = (val: boolean) => {
    playEffect('click');
    updateCheat('isInvincible', val);
    logger.info(`GAME_CHEAT_DETECTED: Invincibility toggled ${val ? 'ON' : 'OFF'}`);
  };

  const handleSpeedOverrideChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === 'null' ? null : parseInt(e.target.value, 10);
    updateCheat('speedOverride', val);
    logger.info(`GAME_CHEAT_DETECTED: Speed override interval updated to ${val}ms`);
  };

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
          <span>Settings</span>
        </Button>
        <h1 className="text-xl md:text-2xl font-display font-bold text-game-text-primary flex items-center gap-2">
          <ShieldAlert className="text-game-warning" size={24} />
          <span>QA Developer Console</span>
        </h1>
      </div>

      {/* Warning banner */}
      <div className="bg-game-error/10 border border-game-error/20 rounded-radius-lg p-space-4 text-left">
        <div className="flex gap-space-3 items-start">
          <span className="text-xl">⚠️</span>
          <div>
            <h3 className="text-sm font-bold text-game-error">Cheats Disqualification Rule</h3>
            <p className="text-xs text-game-text-secondary leading-relaxed mt-1">
              Activating any option below (Invincibility, Speed Override, or Score Boost) flags the active session as <code className="text-game-error bg-game-error/5 py-0.5 px-1 font-mono rounded">is_cheat: true</code>. Disqualified scores cannot be submitted or written to the Top 10 high-scores leaderboard.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-space-4">
        {/* Cheat 1: Invincibility */}
        <Card className="flex flex-col gap-space-3 bg-game-surface border border-game-border shadow-shadow-1 text-left">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <ShieldAlert size={18} className="text-game-error" />
            <span>Invincibility Mode</span>
          </h2>
          <p className="text-xs text-game-text-secondary leading-normal">
            Snake head ignores collisions with its own tail segments and wraps around grid edges when hitting outer walls.
          </p>
          <Toggle
            id="invincible"
            label="Enable Invincibility"
            checked={settings.cheats.isInvincible}
            onChange={toggleInvincibility}
          />
        </Card>

        {/* Cheat 2: Speed Override Slider */}
        <Card className="flex flex-col gap-space-4 bg-game-surface border border-game-border shadow-shadow-1 text-left">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <Gauge size={18} className="text-game-accent" />
            <span>Game Speed Override</span>
          </h2>
          <p className="text-xs text-game-text-secondary leading-normal">
            Manually lock the game tick interval (in milliseconds) to make testing slow/fast speeds easier. Overrides progressive speed scaling.
          </p>
          
          <div className="flex flex-col gap-space-2 font-mono">
            <div className="flex justify-between items-center text-sm font-medium text-game-text-secondary">
              <span>Loop Interval:</span>
              <span className="text-game-accent font-bold">
                {settings.cheats.speedOverride === null ? 'Default Progression' : `${settings.cheats.speedOverride}ms`}
              </span>
            </div>
            
            <input
              type="range"
              min="30"
              max="500"
              step="10"
              value={settings.cheats.speedOverride === null ? 150 : settings.cheats.speedOverride}
              onChange={handleSpeedOverrideChange}
              className="w-full h-2 bg-game-border rounded-lg appearance-none cursor-pointer accent-game-accent"
            />
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                playEffect('click');
                updateCheat('speedOverride', null);
              }}
              className="border border-game-border mt-2"
            >
              Reset to Default Progression
            </Button>
          </div>
        </Card>

        {/* Cheat 3: Score Booster */}
        <Card className="flex flex-col gap-space-3 bg-game-surface border border-game-border shadow-shadow-1 text-left">
          <h2 className="text-base font-bold text-game-text-primary flex items-center gap-2 border-b border-game-border pb-2">
            <Sparkles size={18} className="text-game-primary" />
            <span>Score Booster</span>
          </h2>
          <p className="text-xs text-game-text-secondary leading-normal">
            Instantly add +10 points to the active game score. Useful for verifying speed thresholds and new personal best alerts.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={handleScoreBoost}
            className="w-full flex items-center justify-center gap-2 font-semibold mt-1"
          >
            <Sparkles size={16} />
            <span>Boost Active Score +10 pts</span>
          </Button>
        </Card>
      </div>
    </div>
  );
};
export default DevConsolePage;
