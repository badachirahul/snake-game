## Color Tokens

The visual system uses a flat, high-contrast, minimalist color palette optimized for game state legibility.

### Light Mode Tokens
| Token Name | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `color-primary` | `#059669` | Snake body, core brand elements, primary actions |
| `color-secondary` | `#F43F5E` | Food items, secondary actions, high-priority highlights |
| `color-accent` | `#3B82F6` | Special items, active state indicators, focus rings |
| `color-background` | `#F8FAFC` | Main application background |
| `color-surface` | `#FFFFFF` | Game board container, cards, modals, navigation bars |
| `color-border` | `#E2E8F0` | Grid lines, card borders, dividers |
| `color-text-primary` | `#0F172A` | Primary typography, headers, high-contrast text |
| `color-text-secondary`| `#475569` | Secondary body text, labels, metadata |
| `color-text-disabled` | `#94A3B8` | Disabled buttons, inactive states, placeholder text |
| `color-success` | `#10B981` | Success notifications, achievements, positive state shifts |
| `color-warning` | `#F59E0B` | Warning toasts, pause states, mid-game alerts |
| `color-error` | `#EF4444` | Game over state, self-collision alerts, destructive actions |
| `color-info` | `#3B82F6` | System notifications, cheat mode active alerts |

### Dark Mode Tokens
| Token Name | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `color-primary` | `#34D399` | Snake body, core brand elements, primary actions |
| `color-secondary` | `#FB7185` | Food items, secondary actions, high-priority highlights |
| `color-accent` | `#60A5FA` | Special items, active state indicators, focus rings |
| `color-background` | `#0F172A` | Main application background |
| `color-surface` | `#1E293B` | Game board container, cards, modals, navigation bars |
| `color-border` | `#334155` | Grid lines, card borders, dividers |
| `color-text-primary` | `#F8FAFC` | Primary typography, headers, high-contrast text |
| `color-text-secondary`| `#CBD5E1` | Secondary body text, labels, metadata |
| `color-text-disabled` | `#64748B` | Disabled buttons, inactive states, placeholder text |
| `color-success` | `#34D399` | Success notifications, achievements, positive state shifts |
| `color-warning` | `#FBBF24` | Warning toasts, pause states, mid-game alerts |
| `color-error` | `#F87171` | Game over state, self-collision alerts, destructive actions |
| `color-info` | `#60A5FA` | System notifications, cheat mode active alerts |

---

## Typography

The typography scale is built on a geometric sans-serif family for layouts and an ultra-legible monospaced family for real-time score tracking.

### Font Families
- **Display Font**: `Plus Jakarta Sans`, system-ui, -apple-system, sans-serif
- **Body Font**: `Inter`, system-ui, -apple-system, sans-serif
- **Mono Font**: `JetBrains Mono`, monospace (used for scores, timers, coordinate displays, and leaderboards)

### Size Scale
| Token | Pixel Value | Line Height | Letter Spacing | Weight Options | Usage Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `font-xs` | `12px` | `16px` | `0.05em` | `Medium (500)` | Game metadata, timestamps, grid coordinate debuggers |
| `font-sm` | `14px` | `20px` | `0px` | `Regular (400)`, `Medium (500)` | Button labels, table headers, form input labels |
| `font-base`| `16px` | `24px` | `0px` | `Regular (400)`, `Medium (500)` | Body text, settings descriptions, toast messages |
| `font-lg` | `18px` | `28px` | `-0.01em` | `Medium (500)`, `SemiBold (600)`| List items, leaderboard entries, active settings options |
| `font-xl` | `20px` | `28px` | `-0.01em` | `SemiBold (600)` | Card titles, sub-sections, modal headers |
| `font-2xl`| `24px` | `32px` | `-0.02em` | `Bold (700)` | Section headers, pause screen titles |
| `font-3xl`| `32px` | `40px` | `-0.02em` | `Bold (700)` | Game Over titles, live score displays, splash screens |

---

## Spacing Scale

Built on a strict `4px` base grid. All layout margins, paddings, and gaps must use these tokens.

| Token Name | Pixel Value | Typical Application |
| :--- | :--- | :--- |
| `space-0` | `0px` | Reset values, absolute positioning alignments |
| `space-1` | `4px` | Grid cell gaps, focus ring offsets, badge inner padding |
| `space-2` | `8px` | Small button padding, gap between icon and text, list item spacing |
| `space-3` | `12px` | Standard button padding, input field padding, small card gaps |
| `space-4` | `16px` | Card internal padding, game board border padding, general layout gaps |
| `space-5` | `20px` | Sidebar padding, medium modal body padding |
| `space-6` | `24px` | Main layout container padding, page header margins |
| `space-8` | `32px` | Large modal padding, space between major UI blocks |
| `space-10` | `40px` | Hero section margins, splash screen element gaps |
| `space-12` | `48px` | Desktop layout top/bottom margins |
| `space-16` | `64px` | Maximum layout spacing, extreme screen edge buffers |

---

## Border & Radius

### Border Width Tokens
- `border-none`: `0px`
- `border-thin`: `1px` (Default for inputs, card boundaries, grid cell dividers)
- `border-medium`: `2px` (Default for active states, focus indicators, game board frame)
- `border-thick`: `4px` (Default for high-contrast retro borders if toggled)

### Border Style Rules
- All standard borders must be `solid`.
- Grid cell guides (when enabled in settings) must use `dashed` with `border-thin` and `color-border`.

### Border Radius Tokens
- `radius-sm`: `4px` (Individual game board cells, tiny badges)
- `radius-md`: `8px` (Standard buttons, text inputs, small cards)
- `radius-lg`: `12px` (Game board container, main modals, settings panels)
- `radius-pill`: `9999px` (Pill badges, slider handles, theme toggles)

---

## Elevation / Shadow

Minimalist flat design relies on flat borders, but subtle depth is applied to floating elements (modals, toasts, dropdowns) using these tokens:

- `shadow-0`: `none` (Default for game board cells, standard buttons)
- `shadow-1`: `0px 1px 2px 0px rgba(15, 23, 42, 0.05)` (Standard flat cards)
- `shadow-2`: `0px 4px 6px -1px rgba(15, 23, 42, 0.1), 0px 2px 4px -2px rgba(15, 23, 42, 0.1)` (Interactive cards on hover)
- `shadow-3`: `0px 10px 15px -3px rgba(15, 23, 42, 0.1), 0px 4px 6px -4px rgba(15, 23, 42, 0.1)` (Toasts, floating action panels)
- `shadow-4`: `0px 20px 25px -5px rgba(15, 23, 42, 0.15), 0px 8px 10px -6px rgba(15, 23, 42, 0.15)` (Modals, Game Over overlays)

---

## Component States

Interactive elements (buttons, inputs, select lists, toggle switches) must transition uniformly according to these rules:

### Default State
- Background: `color-surface` or `color-primary` (for primary actions)
- Border: `border-thin` with `color-border`
- Text: `color-text-primary`
- Scale: `100%`

### Hover State
- Background: Shift background color by `10%` brightness.
  - Primary interactive: `#047857` (Light Mode) / `#10B981` (Dark Mode)
  - Secondary interactive: `#F1F5F9` (Light Mode) / `#334155` (Dark Mode)
- Cursor: `pointer`
- Transition: `background-color 150ms cubic-bezier(0.4, 0, 0.2, 1)`

### Focus State
- Outline: `border-medium` using `color-accent`
- Outline Offset: `space-1` (`2px`)
- Native browser outline: `none`

### Active State
- Background: Shift background color by `20%` brightness.
  - Primary interactive: `#065F46` (Light Mode) / `#059669` (Dark Mode)
- Transform: Scale down to `98%` (`scale(0.98)`)
- Transition: `transform 50ms cubic-bezier(0.4, 0, 0.2, 1)`

### Disabled State
- Opacity: `0.5` (50% opacity)
- Cursor: `not-allowed`
- Pointer Events: `none`
- Background: `color-text-disabled` at `10%` opacity
- Shadow: `none`

### Loading State
- Opacity: `0.7` (70% opacity)
- Cursor: `wait`
- Pointer Events: `none`
- Spinner: Spin animation applied to loader icon using `duration-normal` with linear easing.

### Error State
- Border: `border-medium` with `color-error`
- Text: `color-error`
- Focus Outline: `border-medium` using `color-error` with `50%` opacity

---

## UI Rules

### Column Grid & Layout
- **Desktop Layout**: 12-column grid, `space-6` (`24px`) gap, max content width of `1200px`.
- **Mobile Layout**: Single-column layout, `space-4` (`16px`) horizontal margins.
- **Game Board Aspect Ratio**: Strictly `1:1` square container containing a `20x20` grid.

### Breakpoints
- **Mobile**: `< 640px`
- **Tablet**: `640px` to `1024px`
- **Desktop**: `> 1024px`

### Icon Size System
- `icon-sm`: `16px` x `16px` (Inline icons, button helpers)
- `icon-md`: `24px` x `24px` (Navigation, settings panels, controls)
- `icon-lg`: `32px` x `32px` (Splash screen branding, status badges)

### Touch Target size
- Minimum touch target size for all interactive elements: `44px` x `44px`.
- Mobile swipe zone: Full-screen overlay on the game board container (`1:1` ratio, minimum `320px` x `320px`).

### Animation & Easing
- **Duration Fast**: `100ms` (Hover states, cell transitions)
- **Duration Normal**: `200ms` (Modals, toasts, panel transitions)
- **Duration Slow**: `400ms` (Game Over screen fade-in, page routing transitions)
- **Easing Standard**: `cubic-bezier(0.4, 0, 0.2, 1)`
- **Easing Decelerate**: `cubic-bezier(0, 0, 0.2, 1)` (Used for entering elements)
- **Easing Accelerate**: `cubic-bezier(0.4, 0, 1, 1)` (Used for exiting elements)

---

## Dark Mode

Dark mode is fully supported and defaults to the user's system preference using the CSS media query `(prefers-color-scheme: dark)`.

### Implementation Rules
- The application root element (`<html>`) must toggle the `.dark` class.
- LocalStorage key `theme` stores user preference (`"light" | "dark"`).
- When `theme` is absent, system preference is evaluated and stored.
- All Tailwind color configurations must map to CSS variables that swap values dynamically when the `.dark` class is present.

---

## Accessibility

The application is designed to comply with WCAG 2.1 AA guidelines.

### Contrast Requirements
- Text elements must maintain a minimum contrast ratio of `4.5:1` against their background.
- Large text elements (`font-3xl` or bold `font-2xl`) must maintain a minimum contrast ratio of `3:1`.
- Interactive components (borders, slider tracks) must maintain a minimum contrast ratio of `3:1` against the background.

### Focus Indicators
- All keyboard-navigable elements must have a highly visible focus ring.
- Focus rings must be implemented using `color-accent` with a width of `border-medium` and an offset of `space-1`.

### Screen Reader Integration
- Screen reader announcements must be triggered dynamically using an ARIA live region (`aria-live="assertive"`).
- Announcements must trigger on:
  - Game Over: `"Game Over. Your final score is [Score]."`
  - New High Score: `"Congratulations! New high score of [Score] achieved!"`
  - Pause State: `"Game paused."` / `"Game resumed."`

### Reduced Motion
- When the media query `(prefers-reduced-motion: reduce)` is active:
  - All UI transitions must be set to `0ms`.
  - Screen shake effects on collision must be disabled.
  - Food spawn particle animations must be disabled.

---

## Files To Create/Edit

To implement this design system accurately, the following files must be created or edited:

### 1. `tailwind.config.ts`
- **Path**: `tailwind.config.ts`
- **Purpose**: Map the exact color tokens, typography scales, spacing scales, border radii, and animation easings defined in this document to Tailwind CSS classes.
- **Implementation**: Use CSS variables (e.g., `var(--color-primary)`) to allow seamless runtime switching between light and dark modes.

### 2. `src/index.css`
- **Path**: `src/index.css`
- **Purpose**: Declare CSS custom variables for light and dark modes. Import fonts (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`). Define global base styles, focus ring defaults, and utility classes for the CSS grid board.

### 3. `src/types/game.ts`
- **Path**: `src/types/game.ts`
- **Purpose**: Define TypeScript types for game coordinates `Coordinate { x: number; y: number }`, directions, game states (`IDLE`, `PLAYING`, `PAUSED`, `GAME_OVER`), and the LocalStorage leaderboard schema.

### 4. `src/services/LeaderboardService.ts`
- **Path**: `src/services/LeaderboardService.ts`
- **Purpose**: Implement the high-score storage abstraction layer. Defines a `LeaderboardService` interface to allow swapping LocalStorage with a remote API in the future.

### 5. `src/context/GameContext.tsx`
- **Path**: `src/context/GameContext.tsx`
- **Purpose**: Manage and share non-performance-critical game states (theme, settings, current user nickname, sound mute state, and high scores) using standard React state.

### 6. `src/hooks/useGameLoop.ts`
- **Path**: `src/hooks/useGameLoop.ts`
- **Purpose**: Core game loop engine. Uses mutable refs to track snake coordinates, current direction, and game tick intervals to ensure 60 FPS rendering and zero input lag. Implements the input queue buffer.

### 7. `src/components/GameBoard.tsx`
- **Path**: `src/components/GameBoard.tsx`
- **Purpose**: Render the 20x20 game board using a strict CSS Grid layout. Renders individual cells with appropriate border-radius and colors (`color-primary` for snake, `color-secondary` for food).

### 8. `src/components/SwipeZone.tsx`
- **Path**: `src/components/SwipeZone.tsx`
- **Purpose**: Wrap the game board with touch event listeners using `react-swipeable` to capture swipe gestures on mobile devices, providing subtle visual feedback on swipe.

### 9. `src/components/Toast.tsx`
- **Path**: `src/components/Toast.tsx`
- **Purpose**: Accessible, screen-reader-friendly notification component to display "New High Score!", "Achievement Unlocked!", and "Game Saved!".

### 10. `src/pages/Play.tsx`
- **Path**: `src/pages/Play.tsx`
- **Purpose**: Main game page layout. Orchestrates the game board, live score tracker, pause/resume overlays, and virtual controls.

### 11. `src/pages/Leaderboard.tsx`
- **Path**: `src/pages/Leaderboard.tsx`
- **Purpose**: High scores screen displaying the Top 10 persistent scores, formatted using `JetBrains Mono` for pristine column alignment.

### 12. `src/pages/Settings.tsx`
- **Path**: `src/pages/Settings.tsx`
- **Purpose**: Settings interface containing the theme toggle, sound control switches, difficulty selectors, and developer-only cheat modes (invincibility, speed control, instant score boost).