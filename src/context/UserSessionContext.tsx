import React, { createContext, useContext, useState, useEffect } from 'react';
import type { UserSessionState, UserSessionContextType } from '../types';
import { logger } from '../utils/logger';

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'snake_v1_player';
const DEV_SESSION_KEY = 'snake_game_dev_mode';

export const UserSessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<UserSessionState>({
    nickname: null,
    role: 'guest',
    isAuthenticated: false,
    createdAt: null,
  });

  // Restore session on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      const isDev = sessionStorage.getItem(DEV_SESSION_KEY) === 'true';
      
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.nickname) {
          const role = isDev ? 'developer' : 'player';
          setState({
            nickname: parsed.nickname,
            role,
            isAuthenticated: true,
            createdAt: parsed.createdAt || new Date().toISOString(),
          });
          logger.info(`Session auto-restored for ${parsed.nickname} as role ${role}`, { role });
          return;
        }
      }
      
      if (isDev) {
        // Dev mode is enabled but no player profile exists yet
        setState((prev) => ({ ...prev, role: 'developer' }));
      }
    } catch (e) {
      logger.error('Failed to restore user session', e);
      // Force logout if storage is corrupted
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      sessionStorage.removeItem(DEV_SESSION_KEY);
    }
  }, []);

  const setNickname = (nickname: string) => {
    if (!nickname || nickname.trim().length === 0 || nickname.trim().length > 15) {
      logger.warn('Invalid nickname rejected', { nickname });
      return;
    }
    
    const cleanName = nickname.trim();
    const isDev = sessionStorage.getItem(DEV_SESSION_KEY) === 'true';
    const role = isDev ? 'developer' : 'player';
    const createdAt = new Date().toISOString();
    
    const profile = {
      id: 'p-' + Math.random().toString(36).substring(2, 11),
      nickname: cleanName,
      createdAt,
    };
    
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
      setState({
        nickname: cleanName,
        role,
        isAuthenticated: true,
        createdAt,
      });
      logger.info(`Player profile session created for ${cleanName}`, { role }, cleanName);
    } catch (e) {
      logger.error('Failed to write player session to LocalStorage', e);
    }
  };

  const elevateToDeveloper = (): boolean => {
    try {
      sessionStorage.setItem(DEV_SESSION_KEY, 'true');
      setState((prev) => ({
        ...prev,
        role: 'developer',
      }));
      logger.info('Developer mode enabled. Role elevated to developer.', { role: 'developer' });
      return true;
    } catch (e) {
      logger.error('Failed to elevate to developer mode', e);
      return false;
    }
  };

  const clearSession = () => {
    try {
      const prevName = state.nickname;
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      sessionStorage.removeItem(DEV_SESSION_KEY);
      localStorage.removeItem('snake_v1_active_state'); // Clear active game state too
      
      setState({
        nickname: null,
        role: 'guest',
        isAuthenticated: false,
        createdAt: null,
      });
      logger.info('User session cleared.', {}, prevName);
    } catch (e) {
      logger.error('Failed to clear player session', e);
    }
  };

  return (
    <UserSessionContext.Provider value={{ state, setNickname, elevateToDeveloper, clearSession }}>
      {children}
    </UserSessionContext.Provider>
  );
};

export const useUserSession = () => {
  const context = useContext(UserSessionContext);
  if (!context) {
    throw new Error('useUserSession must be used within a UserSessionProvider');
  }
  return context;
};
