```markdown
# env.md — Environment Variable and Build Configuration Reference

This document defines the environment variables, build-time configurations, deployment environments, and secret handling rules for the modern browser-based Snake Game.

---

## Environment

Variables

Since this is a client-side React 19 application built with Vite, all environment variables intended to be exposed to the client must be prefixed with `VITE_`. Vite statically replaces these variables at build time.

| Variable Name | Type | Required | Environments (dev/staging/prod) | Used In (frontend/backend/both) | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `VITE_APP_ENV` | String | Yes | dev, staging, prod | frontend | Specifies the current environment context. Allowed values: `development`, `staging`, `production`. |
| `VITE_API_BASE_URL` | String | No | dev, staging, prod | frontend | Base URL for the future remote leaderboard API. Used to configure the `LeaderboardService` abstraction layer. Defaults to an empty string in v1 (falling back to LocalStorage). |
| `VITE_ENABLE_CHEAT_MODES` | Boolean | Yes | dev, staging | frontend | Feature flag to enable/disable developer-only cheat modes (invincibility, speed control, instant score boost). Must be set to `false` in production. |
| `VITE_DEFAULT_BOARD_SIZE` | Number | Yes | dev, staging, prod | frontend | The grid dimension for the game board (e.g., `20` for a 20x20 grid). Supports future custom board sizes. |
| `VITE_MAX_LEADERBOARD_ENTRIES` | Number | Yes | dev, staging, prod | frontend | The maximum number of high scores to persist in the local leaderboard array (configured as `10` for v1). |

---

## Build Config

### Build-Time Constants & Feature Flags
Vite injects environment variables into the client bundle via `import.meta.env`. These values are statically replaced during the production build step (`npm run build`). 

### Configuration Mechanisms
1. **Local Files**:
   - `.env.example`: Committed to version control. Serves as the template for developers.
   - `.env.development`: Contains development-specific defaults (e.g., `VITE_ENABLE_CHEAT_MODES=true`).
   - `.env.production`: Contains production-specific defaults (e.g., `VITE_ENABLE_CHEAT_MODES=false`).
   - `.env.local`: Local overrides. **Never committed to version control.**

2. **CI/CD Variables**:
   - Environment variables for staging and production are injected during the GitHub Actions build phase or configured directly in the Vercel project dashboard.

3. **TypeScript Integration**:
   - Strong typing for environment variables is enforced via `src/vite-env.d.ts` to prevent runtime access to undefined variables.

---

## Environments

### 1. Local (Development)
- **Purpose**: Active feature development, local testing, and debugging.
- **Deployment Target**: Local developer machine (`http://localhost:5173`).
- **Environment-Specific Behavior**:
  - `VITE_ENABLE_CHEAT_MODES` is set to `true`.
  - Detailed console logging is enabled.
  - Mock latency can be simulated in the `LeaderboardService`.
  - Hot Module Replacement (HMR) is active.

### 2. Development (Vercel Preview - Dev Branch)
- **Purpose**: Automated integration testing and QA verification of the latest features.
- **Deployment Target**: Vercel Preview Deployments (triggered by pushes to the `develop` branch).
- **Environment-Specific Behavior**:
  - `VITE_ENABLE_CHEAT_MODES` is set to `true` to allow QA testers to quickly verify collision detection and high scores.
  - Unminified source maps are generated for easier debugging.

### 3. Staging (Vercel Preview - Release Branch)
- **Purpose**: Pre-production release candidate verification, accessibility audits (WCAG 2.1 AA), and performance benchmarking.
- **Deployment Target**: Vercel Preview Deployments (triggered by pull requests to the `main` branch).
- **Environment-Specific Behavior**:
  - `VITE_ENABLE_CHEAT_MODES` is set to `false`.
  - Production-grade minification and asset optimization are applied.
  - Leaderboard points to a staging environment (if a remote API is integrated in the future).

### 4. Production (Vercel Production)
- **Purpose**: Live public-facing game environment.
- **Deployment Target**: Vercel Production (`https://[your-snake-game].vercel.app`).
- **Environment-Specific Behavior**:
  - `VITE_ENABLE_CHEAT_MODES` is strictly set to `false`.
  - Console logs (`console.log`, `console.debug`) are stripped out during the build process using the Vite `esbuild` configuration.
  - Strict security headers and production caching strategies are active.

---

## Secret Handling Rules

### Storage
- Although the v1 application is client-side and does not require sensitive API keys, any future integration keys (e.g., database credentials, third-party analytics tokens) must be stored securely in the **Vercel Environment Variables Console** and **GitHub Secrets**.

### Hard Constraints
- **No Secrets in Source Control**: Secrets, API keys, private keys, or credentials must never be committed to the Git repository.
- **Gitignore Enforcement**: The `.gitignore` file must explicitly block `.env`, `.env.local`, `.env.production`, and any other `.env.*` files except `.env.example`.

### Compromise Protocol
If a secret is accidentally committed to a public or private repository:
1. **Revoke and Rotate**: Immediately invalidate the compromised credential at the provider source. Generate a replacement key.
2. **Purge History**: Use `git-filter-repo` or the BFG Repo-Cleaner to permanently delete the secret from all branches and commit history. Do not rely on a simple subsequent commit to delete the file.
3. **Audit Access Logs**: Check the provider logs for unauthorized access during the exposure window.
4. **Notify Team**: Inform the development team to pull the purged repository and update their local `.env.local` files with the newly rotated keys.

---

## .env.example

```bash
# ==============================================================================
# Snake Game - Environment Configuration Template
# Copy this file to '.env.local' for local development.
# Do not commit '.env.local' with real values to source control.
# ==============================================================================

# Current application environment (development, staging, production)
VITE_APP_ENV=development

# Base URL for the future remote leaderboard API.
# Leave blank to default to LocalStorage-backed LeaderboardService.
VITE_API_BASE_URL=https://api.example.com/v1

# Enable developer-only cheat modes (invincibility, speed control, instant score boost)
# Set to 'true' for development/testing, 'false' for production releases.
VITE_ENABLE_CHEAT_MODES=true

# Default game board grid size (e.g., 20 creates a 20x20 grid)
VITE_DEFAULT_BOARD_SIZE=20

# Maximum number of scores to persist in the local leaderboard
VITE_MAX_LEADERBOARD_ENTRIES=10
```

---

## Files To Create/Edit

### 1. `.env.example`
- **Path**: `.env.example`
- **Why**: Provides a clean, documented template of all required environment variables for onboarding new developers.

### 2. `.env.development`
- **Path**: `.env.development`
- **Why**: Specifies development-specific defaults, ensuring cheat modes are enabled by default during local development.

### 3. `.env.production`
- **Path**: `.env.production`
- **Why**: Specifies production-specific defaults, ensuring cheat modes are disabled by default when building the production bundle.

### 4. `.gitignore`
- **Path**: `.gitignore`
- **Why**: Prevents local environment files containing user-specific configurations or potential secrets from being committed to Git.
- **Content to Add**:
  ```text

# Environments
  .env
  .env.local
  .env.development.local
  .env.test.local
  .env.production.local
  ```

### 5. `src/vite-env.d.ts`
- **Path**: `src/vite-env.d.ts`
- **Why**: Declares TypeScript types for Vite's `import.meta.env` to ensure type safety and autocompletion across the codebase.
- **Content to Add**:
  ```typescript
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
  ```

### 6. `src/config/env.ts`
- **Path**: `src/config/env.ts`
- **Why**: Centralizes environment variable parsing, converts string values (e.g., `"true"`, `"20"`) to appropriate TypeScript types (boolean, number), and provides safe fallback values.
- **Content to Add**:
  ```typescript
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
  ```
```