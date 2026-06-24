import { ENV } from '../config/env';

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

interface LogContext {
  timestamp: string;
  requestId: string;
  userIdHash: string;
  environment: string;
  appVersion: string;
  device: {
    userAgent: string;
    screenResolution: string;
    isTouchDevice: boolean;
  };
}

// Generate a random UUID for the session
const sessionRequestId = (() => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'f-' + Math.random().toString(36).substring(2, 15);
})();

// Simple synchronous hashing function (FNV-1a) to hash nicknames for privacy (PII redaction)
function fnv1a(str: string): string {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function getUserIdHash(nickname: string | null): string {
  if (!nickname) return 'anonymous';
  return fnv1a(nickname.trim().toLowerCase());
}

function redactPasscode(message: string): string {
  return message.replace(/SNAKEDEV2026/g, '[REDACTED]');
}

function getContext(nickname: string | null = null): LogContext {
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
  const width = typeof window !== 'undefined' ? window.innerWidth : 0;
  const height = typeof window !== 'undefined' ? window.innerHeight : 0;
  const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  // Read from local storage if nickname is not provided to see if there is an active session
  let activeNickname = nickname;
  if (!activeNickname && typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = window.localStorage.getItem('snake_v1_player');
      if (stored) {
        const parsed = JSON.parse(stored);
        activeNickname = parsed.nickname || null;
      }
    } catch {
      // Ignore storage errors during logging
    }
  }

  return {
    timestamp: new Date().toISOString(),
    requestId: sessionRequestId,
    userIdHash: getUserIdHash(activeNickname),
    environment: ENV.APP_ENV,
    appVersion: '1.0.0',
    device: {
      userAgent,
      screenResolution: `${width}x${height}`,
      isTouchDevice,
    },
  };
}

export const logger = {
  debug(message: string, contextData?: Record<string, any>, nickname?: string | null) {
    if (ENV.APP_ENV === 'production') return; // Stripped in production
    console.debug(
      `[DEBUG] ${redactPasscode(message)}`,
      JSON.stringify({ ...getContext(nickname), ...contextData }, null, 2)
    );
  },

  info(message: string, contextData?: Record<string, any>, nickname?: string | null) {
    if (ENV.APP_ENV === 'production') return;
    console.info(
      `[INFO] ${redactPasscode(message)}`,
      JSON.stringify({ ...getContext(nickname), ...contextData })
    );
  },

  warn(message: string, contextData?: Record<string, any>, nickname?: string | null) {
    console.warn(
      `[WARN] ${redactPasscode(message)}`,
      JSON.stringify({ ...getContext(nickname), ...contextData })
    );
  },

  error(message: string, errorObj?: any, contextData?: Record<string, any>, nickname?: string | null) {
    console.error(
      `[ERROR] ${redactPasscode(message)}`,
      JSON.stringify({
        ...getContext(nickname),
        error: errorObj instanceof Error ? { message: errorObj.message, stack: errorObj.stack } : errorObj,
        ...contextData,
      })
    );
  },
};
