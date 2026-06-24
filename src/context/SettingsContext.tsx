import React, { createContext, useContext, useState, useEffect } from 'react';
import type { GameSettings, SettingsContextType } from '../types';
import { logger } from '../utils/logger';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const SETTINGS_STORAGE_KEY = 'snake_v1_settings';

const DEFAULT_SETTINGS: GameSettings = {
  theme: 'system',
  soundVolume: 0.8,
  soundMuted: false,
  notificationsMuted: false,
  controlType: 'keyboard',
  swipeSensitivity: 3,
  developerModeEnabled: false,
  cheats: {
    isInvincible: false,
    speedOverride: null,
    instantScoreBoost: 0,
  },
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);

  // Load settings on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) {
          // Merge with defaults to ensure any new keys are present
          setSettings({
            ...DEFAULT_SETTINGS,
            ...parsed,
            // Never persist active cheats across restarts/reloads
            cheats: { ...DEFAULT_SETTINGS.cheats },
          });
          logger.info('User settings loaded successfully.');
          return;
        }
      }
    } catch (e) {
      logger.error('Failed to load user settings', e);
    }
  }, []);

  // Sync settings with LocalStorage when they change
  const saveSettings = (newSettings: GameSettings) => {
    try {
      // Don't save cheats to LocalStorage
      const { cheats, ...serializable } = newSettings;
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(serializable));
    } catch (e) {
      logger.error('Failed to save user settings to LocalStorage', e);
    }
  };

  const updateSetting = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    setSettings((prev) => {
      const updated = {
        ...prev,
        [key]: value,
      };
      saveSettings(updated);
      logger.info(`Setting updated: ${key} = ${value}`);
      return updated;
    });
  };

  const updateCheat = <K extends keyof GameSettings['cheats']>(key: K, value: GameSettings['cheats'][K]) => {
    setSettings((prev) => {
      const updated = {
        ...prev,
        cheats: {
          ...prev.cheats,
          [key]: value,
        },
      };
      logger.info(`Cheat toggled: ${key} = ${value}`);
      return updated;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
      logger.info('Settings reset to default values.');
    } catch (e) {
      logger.error('Failed to clear/reset settings in LocalStorage', e);
    }
  };

  // Monitor theme changes and update class list on documentElement
  useEffect(() => {
    const root = window.document.documentElement;
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const activeTheme = settings.theme === 'system' ? systemTheme : settings.theme;

    if (activeTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Listen to system theme changes dynamically if 'system' theme is active
  useEffect(() => {
    if (settings.theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      const root = window.document.documentElement;
      if (e.matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, [settings.theme]);

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, updateCheat, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
export default SettingsContext;
