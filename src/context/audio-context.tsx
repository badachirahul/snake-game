import React, { createContext, useContext, useEffect } from 'react';
import { useSettings } from './SettingsContext';
import { soundService } from '../services/audio/sound.service';
import type { SoundEffectType } from '../services/audio/sound.service';

interface AudioContextType {
  playEffect: (effect: SoundEffectType) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings } = useSettings();

  // Sync mute state and volume to the sound service
  useEffect(() => {
    soundService.setMute(settings.soundMuted);
  }, [settings.soundMuted]);

  useEffect(() => {
    soundService.setVolume(settings.soundVolume);
  }, [settings.soundVolume]);

  const playEffect = (effect: SoundEffectType) => {
    soundService.play(effect);
  };

  return (
    <AudioContext.Provider value={{ playEffect }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};
export default AudioContext;
