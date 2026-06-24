export const ENV = {
  APP_ENV: import.meta.env.VITE_APP_ENV || 'development',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '',
  ENABLE_CHEAT_MODES: import.meta.env.VITE_ENABLE_CHEAT_MODES === 'true',
  DEFAULT_BOARD_SIZE: parseInt(import.meta.env.VITE_DEFAULT_BOARD_SIZE || '20', 10),
  MAX_LEADERBOARD_ENTRIES: parseInt(import.meta.env.VITE_MAX_LEADERBOARD_ENTRIES || '10', 10),
} as const;

// Validate critical configurations
if (isNaN(ENV.DEFAULT_BOARD_SIZE) || ENV.DEFAULT_BOARD_SIZE <= 0) {
  throw new Error('Invalid VITE_DEFAULT_BOARD_SIZE configuration');
}
if (isNaN(ENV.MAX_LEADERBOARD_ENTRIES) || ENV.MAX_LEADERBOARD_ENTRIES <= 0) {
  throw new Error('Invalid VITE_MAX_LEADERBOARD_ENTRIES configuration');
}
