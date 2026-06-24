/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_ENV: 'development' | 'staging' | 'production';
  readonly VITE_API_BASE_URL: string;
  readonly VITE_ENABLE_CHEAT_MODES: string; // Vite env variables are injected as strings
  readonly VITE_DEFAULT_BOARD_SIZE: string;
  readonly VITE_MAX_LEADERBOARD_ENTRIES: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
