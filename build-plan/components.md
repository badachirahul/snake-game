## Component Index

### Base UI Primitives
1. [Button](#button)
2. [Input](#input)
3. [TextArea](#textarea)
4. [Select](#select)
5. [Checkbox](#checkbox)
6. [Radio](#radio)
7. [Toggle](#toggle)
8. [Modal](#modal)
9. [Drawer](#drawer)
10. [Toast](#toast)
11. [Tooltip](#tooltip)
12. [Badge](#badge)
13. [Avatar](#avatar)
14. [Card](#card)
15. [Spinner](#spinner)
16. [EmptyState](#emptystate)
17. [ErrorBoundary](#errorboundary)

### Product-Specific Components
18. [GameBoard](#gameboard)
19. [ScoreBoard](#scoreboard)
20. [SwipeZone](#swipezone)
21. [LeaderboardTable](#leaderboardtable)
22. [DeveloperConsole](#developerconsole)

---

### Button

**Purpose**
A reusable interactive trigger for actions, navigation, or form submissions across the application.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `variant` | `'primary' \| 'secondary' \| 'accent' \| 'danger' \| 'ghost'` | No | `'primary'` | Visual style variant matching the design system tokens. |
| `size` | `'sm' \| 'md' \| 'lg'` | No | `'md'` | Padding and font-size scale of the button. |
| `type` | `'button' \| 'submit' \| 'reset'` | No | `'button'` | Native HTML button type. |
| `onClick` | `(event: React.MouseEvent<HTMLButtonElement>) => void` | No | `undefined` | Click event handler. |
| `disabled` | `boolean` | No | `false` | Disables user interaction and applies disabled styling. |
| `isLoading` | `boolean` | No | `false` | Shows a loading spinner and disables interaction. |
| `children` | `React.ReactNode` | Yes | *None* | Content to be rendered inside the button. |
| `ariaLabel` | `string` | No | `undefined` | Accessible label for screen readers when text content is insufficient. |

**States**
- **Default**: Styled with the variant's token backgrounds. `primary` uses `color-primary` (Emerald), `secondary` uses `color-secondary` (Rose), `accent` uses `color-accent` (Blue), `danger` uses Red-600, `ghost` is transparent.
- **Hover**: Background shifts to a darker shade (e.g., Emerald-700 for primary). Transition duration is 150ms.
- **Focus**: Displays a high-contrast focus ring (`ring-2 ring-offset-2 ring-accent`) when navigated via keyboard.
- **Active**: Scales down slightly (`scale-95`) to provide tactile feedback.
- **Loading**: Disables pointer events, hides text, and displays a centered `Spinner` component matching the text color.
- **Error**: Flashes a red border (`border-red-500 animate-shake`) if an action fails immediately.
- **Disabled**: Background opacity drops to 50% (`opacity-50`), cursor changes to `not-allowed`, and pointer events are disabled.
- **Empty**: Renders a compact square layout if no text children are provided, optimized for icon-only usage.

**Accessibility**
- **ARIA Role**: `role="button"` (implicit).
- **Required aria-* attributes**: `aria-busy={isLoading}`, `aria-disabled={disabled}`.
- **Keyboard Interaction Map**:
  - `Enter` / `Space` → Triggers `onClick` handler.
- **Screen Reader Announcement**: Announces button text or `ariaLabel`, followed by "button". If `isLoading` is true, announces "Loading, please wait".

**Usage Rules**
- **SHOULD** be used for the "Start Game" action on the Main Menu or "Restart" on the Game Over screen.
- **MUST NOT** be used as a simple wrapper for text links; use standard anchor tags or React Router `Link` elements instead.

**Do / Don't**
- **DO**: `<Button variant="primary" onClick={handlePlay}>Start Game</Button>`
- **DON'T**: `<Button onClick={() => navigate('/play')}>Go to Play Screen</Button>` (Use a styled Link instead for semantic routing).

---

### Input

**Purpose**
A text input field used to capture user text, such as the player's nickname on the Welcome screen.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier for the input field and associated label. |
| `value` | `string` | Yes | *None* | Current value of the input. |
| `onChange` | `(value: string) => void` | Yes | *None* | Callback triggered on text input change. |
| `placeholder` | `string` | No | `undefined` | Placeholder text displayed when empty. |
| `label` | `string` | Yes | *None* | Label text displayed above the input. |
| `error` | `string` | No | `undefined` | Error message text. Displays error state if present. |
| `disabled` | `boolean` | No | `false` | Disables interaction and applies disabled styling. |
| `maxLength` | `number` | No | `15` | Maximum number of characters allowed. |

**States**
- **Default**: White background (`color-surface`), border `color-border`, text `color-text-primary`.
- **Hover**: Border darkens to `color-text-secondary`.
- **Focus**: Border changes to `color-accent` with a subtle blue ring.
- **Active**: Same as focus state.
- **Loading**: Input is disabled, and a small spinner is shown at the right edge of the input box.
- **Error**: Border changes to `color-secondary` (Rose), and the error message is rendered below the input in Rose-600.
- **Disabled**: Background changes to `color-background`, text color becomes `color-text-disabled`, cursor is `not-allowed`.
- **Empty**: Displays placeholder text in `color-text-disabled`.

**Accessibility**
- **ARIA Role**: `role="textbox"` (implicit).
- **Required aria-* attributes**: `aria-invalid={!!error}`, `aria-describedby={error ? `${id}-error` : undefined}`, `aria-required="true"`.
- **Keyboard Interaction Map**:
  - `Tab` → Focuses the input element.
- **Screen Reader Announcement**: Announces "Label, edit text", then the current value or placeholder. If an error is active, announces the error message.

**Usage Rules**
- **SHOULD** be used on the Welcome Screen (`SCR-001`) to capture the player's nickname.
- **MUST NOT** be used for toggling settings like sound or dark theme; use `Toggle` or `Checkbox` instead.

**Do / Don't**
- **DO**: `<Input id="nickname" label="Enter Nickname" value={name} onChange={setName} maxLength={12} />`
- **DON'T**: `<Input id="sound" label="Mute Sound" value={soundState} onChange={setSoundState} />`

---

### TextArea

**Purpose**
A multi-line text input field for longer text entries (e.g., developer console notes or feedback submissions).

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier for the textarea and label. |
| `value` | `string` | Yes | *None* | Current value of the textarea. |
| `onChange` | `(value: string) => void` | Yes | *None* | Callback triggered on text change. |
| `placeholder` | `string` | No | `undefined` | Placeholder text. |
| `label` | `string` | Yes | *None* | Label text displayed above the textarea. |
| `error` | `string` | No | `undefined` | Error message text. |
| `disabled` | `boolean` | No | `false` | Disables interaction. |
| `rows` | `number` | No | `4` | Number of visible text lines. |

**States**
- **Default**: White background, border `color-border`, text `color-text-primary`.
- **Hover**: Border darkens to `color-text-secondary`.
- **Focus**: Border changes to `color-accent` with a blue ring.
- **Active**: Same as focus state.
- **Loading**: Input is disabled with a subtle opacity reduction.
- **Error**: Border changes to `color-secondary` (Rose), and the error message is rendered below in Rose-600.
- **Disabled**: Background is `color-background`, text color is `color-text-disabled`, cursor is `not-allowed`.
- **Empty**: Displays placeholder text in `color-text-disabled`.

**Accessibility**
- **ARIA Role**: `role="textbox"` (implicit, multi-line).
- **Required aria-* attributes**: `aria-invalid={!!error}`, `aria-describedby={error ? `${id}-error` : undefined}`.
- **Keyboard Interaction Map**:
  - `Tab` → Focuses the textarea.
  - `Enter` → Inserts a new line.
- **Screen Reader Announcement**: Announces "Label, multi-line edit text", then the current value.

**Usage Rules**
- **SHOULD** be used in developer feedback forms or diagnostic logs inside the Developer Console.
- **MUST NOT** be used for single-line text inputs like nicknames.

**Do / Don't**
- **DO**: `<TextArea id="feedback" label="Bug Report Details" value={logs} onChange={setLogs} rows={6} />`
- **DON'T**: `<TextArea id="player-name" label="Player Name" value={name} onChange={setName} />`

---

### Select

**Purpose**
A dropdown component allowing users to choose one option from a predefined list.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier. |
| `value` | `string` | Yes | *None* | Currently selected option value. |
| `onChange` | `(value: string) => void` | Yes | *None* | Callback triggered when a new option is selected. |
| `options` | `Array<{ value: string; label: string }>` | Yes | *None* | Array of option objects. |
| `label` | `string` | Yes | *None* | Label text displayed above the select. |
| `disabled` | `boolean` | No | `false` | Disables interaction. |

**States**
- **Default**: Styled with `color-surface` background, `color-border`, and a custom dropdown arrow icon.
- **Hover**: Border darkens to `color-text-secondary`.
- **Focus**: Border changes to `color-accent` with a blue ring.
- **Active**: Dropdown menu opens, displaying option items.
- **Loading**: Dropdown is disabled, and the arrow icon is replaced by a small spinner.
- **Error**: Border turns to Rose-600.
- **Disabled**: Opacity drops to 50%, background becomes `color-background`, cursor is `not-allowed`.
- **Empty**: Displays a default placeholder option if no valid option is selected.

**Accessibility**
- **ARIA Role**: `role="combobox"` (implicit for native select).
- **Required aria-* attributes**: `aria-expanded` (if custom dropdown), `aria-disabled={disabled}`.
- **Keyboard Interaction Map**:
  - `Space` / `Enter` → Opens the dropdown.
  - `ArrowUp` / `ArrowDown` → Navigates options.
  - `Escape` → Closes the dropdown.
- **Screen Reader Announcement**: Announces the label, current selection, and total number of options.

**Usage Rules**
- **SHOULD** be used in the Settings screen to select the visual theme (e.g., "Light", "Dark", "System").
- **MUST NOT** be used for simple binary choices; use a `Toggle` or `Checkbox` instead.

**Do / Don't**
- **DO**: `<Select id="theme-select" label="Visual Theme" value={theme} onChange={setTheme} options={[{value: 'light', label: 'Light'}, {value: 'dark', label: 'Dark'}]} />`
- **DON'T**: `<Select id="sound-toggle" label="Sound Effects" value={sound} onChange={setSound} options={[{value: 'on', label: 'On'}, {value: 'off', label: 'Off'}]} />`

---

### Checkbox

**Purpose**
A control that allows users to toggle a binary option on or off.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier. |
| `checked` | `boolean` | Yes | *None* | Current checked state. |
| `onChange` | `(checked: boolean) => void` | Yes | *None* | Callback triggered when checked state changes. |
| `label` | `string` | Yes | *None* | Label text displayed next to the checkbox. |
| `disabled` | `boolean` | No | `false` | Disables interaction. |

**States**
- **Default (Unchecked)**: Square box with `color-border` and white background.
- **Default (Checked)**: Square box filled with `color-primary` (Emerald) containing a white checkmark icon.
- **Hover**: Border turns to `color-primary`.
- **Focus**: Displays a high-contrast blue focus ring around the box.
- **Active**: Scales down slightly on press.
- **Loading**: Box opacity is reduced, and interaction is blocked.
- **Error**: Border turns to Rose-600.
- **Disabled**: Background becomes `color-background`, border is `color-text-disabled`, cursor is `not-allowed`.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="checkbox"`.
- **Required aria-* attributes**: `aria-checked={checked}`, `aria-disabled={disabled}`.
- **Keyboard Interaction Map**:
  - `Space` → Toggles checked state.
- **Screen Reader Announcement**: Announces "Label, checkbox, checked" or "not checked".

**Usage Rules**
- **SHOULD** be used in the Developer Console to toggle settings like "Invincibility Mode".
- **MUST NOT** be used when a sliding switch layout is expected by the design spec; use `Toggle` instead.

**Do / Don't**
- **DO**: `<Checkbox id="invincible" label="Enable Invincibility" checked={isInvincible} onChange={setIsInvincible} />`
- **DON'T**: `<Checkbox id="volume" label="Volume Level" checked={volume} onChange={setVolume} />`

---

### Radio

**Purpose**
A component allowing users to select exactly one option from a small set of mutually exclusive choices.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier. |
| `name` | `string` | Yes | *None* | Group name for the radio buttons. |
| `value` | `string` | Yes | *None* | Value of this specific radio button. |
| `selectedValue` | `string` | Yes | *None* | Currently selected value in the group. |
| `onChange` | `(value: string) => void` | Yes | *None* | Callback triggered when selected. |
| `label` | `string` | Yes | *None* | Label text. |
| `disabled` | `boolean` | No | `false` | Disables interaction. |

**States**
- **Default (Unselected)**: Circle with `color-border` and white background.
- **Default (Selected)**: Circle with a thick `color-primary` border and a centered solid `color-primary` dot.
- **Hover**: Border darkens to `color-primary`.
- **Focus**: Displays a high-contrast blue focus ring around the circle.
- **Active**: Scales down slightly on click.
- **Loading**: Circle is greyed out.
- **Error**: Border is Rose-600.
- **Disabled**: Background is `color-background`, border is `color-text-disabled`, cursor is `not-allowed`.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="radio"`.
- **Required aria-* attributes**: `aria-checked={selectedValue === value}`, `aria-disabled={disabled}`.
- **Keyboard Interaction Map**:
  - `ArrowUp` / `ArrowLeft` → Selects previous radio button in group.
  - `ArrowDown` / `ArrowRight` → Selects next radio button in group.
  - `Space` → Selects the focused radio button.
- **Screen Reader Announcement**: Announces "Label, radio button, selected" or "not selected", along with position in group (e.g., "1 of 3").

**Usage Rules**
- **SHOULD** be used in Settings for selecting game difficulty (e.g., "Easy", "Medium", "Hard") when displayed as a list.
- **MUST NOT** be used when there are more than 5 options; use a `Select` dropdown instead.

**Do / Don't**
- **DO**: `<Radio id="diff-easy" name="difficulty" value="easy" selectedValue={diff} onChange={setDiff} label="Easy" />`
- **DON'T**: `<Radio id="country" name="country" value="US" selectedValue={country} onChange={setCountry} label="United States" />` (Too many options for radio buttons).

---

### Toggle

**Purpose**
A sliding switch component used to instantly toggle a setting on or off.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier. |
| `checked` | `boolean` | Yes | *None* | Current state of the toggle. |
| `onChange` | `(checked: boolean) => void` | Yes | *None* | Callback triggered when toggled. |
| `label` | `string` | Yes | *None* | Label text. |
| `disabled` | `boolean` | No | `false` | Disables interaction. |

**States**
- **Default (Off)**: Rounded capsule container in `color-border` with a white circular slider knob on the left.
- **Default (On)**: Container changes to `color-primary` (Emerald) with the knob slid to the right.
- **Hover**: Container background darkens slightly.
- **Focus**: Displays a high-contrast blue focus ring around the capsule.
- **Active**: Knob expands slightly in width during press.
- **Loading**: Toggle is greyed out and non-interactive.
- **Error**: Container border flashes Rose-600.
- **Disabled**: Container is light grey (`color-background`), knob is dark grey, cursor is `not-allowed`.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="switch"`.
- **Required aria-* attributes**: `aria-checked={checked}`, `aria-disabled={disabled}`.
- **Keyboard Interaction Map**:
  - `Space` / `Enter` → Toggles switch state.
- **Screen Reader Announcement**: Announces "Label, switch, on" or "off".

**Usage Rules**
- **SHOULD** be used in the Settings screen to toggle "Sound Effects" or "Dark Theme".
- **MUST NOT** be used for multi-option selections; use `Select` or `Radio` instead.

**Do / Don't**
- **DO**: `<Toggle id="sound-effects" label="Sound Effects" checked={soundEnabled} onChange={setSoundEnabled} />`
- **DON'T**: `<Toggle id="game-speed" label="Game Speed" checked={isFast} onChange={setIsFast} />` (Speed should be a slider or select, not a binary toggle).

---

### Modal

**Purpose**
An overlay dialog that blocks interaction with the underlying page to focus attention on a critical action or information.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `isOpen` | `boolean` | Yes | *None* | Controls visibility of the modal. |
| `onClose` | `() => void` | Yes | *None* | Callback triggered when closing the modal. |
| `title` | `string` | Yes | *None* | Title displayed at the top of the modal. |
| `children` | `React.ReactNode` | Yes | *None* | Modal content. |
| `footer` | `React.ReactNode` | No | `undefined` | Optional action buttons displayed at the bottom. |

**States**
- **Default**: Centered on screen over a dark semi-transparent backdrop (`bg-slate-900/50 backdrop-blur-sm`). Modal container uses `color-surface` with rounded corners and a shadow.
- **Hover**: Not applicable for the modal container itself.
- **Focus**: Focus is trapped within the modal container. The close button receives default focus.
- **Active**: Not applicable.
- **Loading**: Content inside the modal can display a loading spinner while keeping the modal structure intact.
- **Error**: Can display an error banner at the top of the modal content.
- **Disabled**: Not applicable.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="dialog"`.
- **Required aria-* attributes**: `aria-modal="true"`, `aria-labelledby="modal-title"`.
- **Keyboard Interaction Map**:
  - `Escape` → Triggers `onClose`.
  - `Tab` → Traps focus and cycles through interactive elements inside the modal.
- **Screen Reader Announcement**: Announces "Modal open: [Title]" and reads the content. Focus is placed on the first focusable element.

**Usage Rules**
- **SHOULD** be used on the Game Board screen (`SCR-003`) to display the "Game Over" or "Pause" state overlays.
- **MUST NOT** be used for transient notifications; use `Toast` instead.

**Do / Don't**
- **DO**: `<Modal isOpen={isPaused} onClose={resumeGame} title="Game Paused"><PauseMenu /></Modal>`
- **DON'T**: `<Modal isOpen={showToast} onClose={hideToast} title="Score Saved!"><p>Your score was saved.</p></Modal>` (Use Toast instead).

---

### Drawer

**Purpose**
A panel that slides in from the edge of the screen, typically used for settings or secondary navigation on mobile devices.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `isOpen` | `boolean` | Yes | *None* | Controls visibility of the drawer. |
| `onClose` | `() => void` | Yes | *None* | Callback triggered when closing. |
| `title` | `string` | Yes | *None* | Title displayed at the top. |
| `position` | `'left' \| 'right'` | No | `'right'` | Edge from which the drawer slides in. |
| `children` | `React.ReactNode` | Yes | *None* | Drawer content. |

**States**
- **Default**: Positioned off-screen, sliding in with a 300ms transition over a semi-transparent backdrop.
- **Hover**: Not applicable.
- **Focus**: Focus is trapped within the drawer.
- **Active**: Not applicable.
- **Loading**: Content can display a spinner.
- **Error**: Can display an error message inside.
- **Disabled**: Not applicable.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="dialog"`.
- **Required aria-* attributes**: `aria-modal="true"`, `aria-labelledby="drawer-title"`.
- **Keyboard Interaction Map**:
  - `Escape` → Triggers `onClose`.
  - `Tab` → Traps focus and cycles through interactive elements inside.
- **Screen Reader Announcement**: Announces "Drawer open: [Title]" and reads content.

**Usage Rules**
- **SHOULD** be used on mobile viewports to display the Leaderboard or Settings panel without leaving the main screen context.
- **MUST NOT** be used as a replacement for the active gameplay screen.

**Do / Don't**
- **DO**: `<Drawer isOpen={showSettings} onClose={toggleSettings} title="Quick Settings"><SettingsForm /></Drawer>`
- **DON'T**: `<Drawer isOpen={isPlaying} onClose={stopGame} title="Active Game"><GameBoard /></Drawer>`

---

### Toast

**Purpose**
A transient, non-disruptive notification that appears briefly at the edge of the screen to confirm an action.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | *None* | Unique identifier. |
| `message` | `string` | Yes | *None* | Notification message text. |
| `type` | `'success' \| 'info' \| 'warning'` | No | `'info'` | Visual category of the toast. |
| `onClose` | `(id: string) => void` | Yes | *None* | Callback triggered when the toast is dismissed or times out. |
| `duration` | `number` | No | `3000` | Time in milliseconds before auto-dismissing. |

**States**
- **Default**: Small card in the bottom-right corner. `success` uses `color-primary` (Emerald) accent border, `warning` uses `color-secondary` (Rose) border, `info` uses `color-accent` (Blue) border.
- **Hover**: Pauses the auto-dismiss timer.
- **Focus**: Displays focus ring around the close button.
- **Active**: Not applicable.
- **Loading**: Not applicable.
- **Error**: Not applicable.
- **Disabled**: Not applicable.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="status"` (for success/info) or `role="alert"` (for warning/high priority).
- **Required aria-* attributes**: `aria-live="polite"` (for status) or `aria-live="assertive"` (for alert).
- **Keyboard Interaction Map**:
  - `Tab` → Focuses the close button.
  - `Space` / `Enter` (on close button) → Dismisses the toast.
- **Screen Reader Announcement**: Automatically reads the toast message upon mounting.

**Usage Rules**
- **SHOULD** be used to notify the player of events like "New High Score!" or "Achievement Unlocked!".
- **MUST NOT** be used for critical errors that require user confirmation before proceeding; use a `Modal` instead.

**Do / Don't**
- **DO**: `<Toast id="hs-toast" message="New High Score! 42 pts" type="success" onClose={dismiss} />`
- **DON'T**: `<Toast id="err-toast" message="Failed to save score. Retry?" type="warning" onClose={dismiss} />` (Requires user choice, use Modal).

---

### Tooltip

**Purpose**
A brief informational popup that appears when hovering over or focusing an element.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `content` | `string` | Yes | *None* | Text content of the tooltip. |
| `position` | `'top' \| 'bottom' \| 'left' \| 'right'` | No | `'top'` | Placement relative to the trigger element. |
| `children` | `React.ReactNode` | Yes | *None* | Trigger element. |

**States**
- **Default**: Hidden.
- **Hover (on trigger)**: Fades in a small, dark card (`bg-slate-900 text-white text-xs`) near the trigger after a 200ms delay.
- **Focus (on trigger)**: Displays the tooltip instantly.
- **Active**: Not applicable.
- **Loading**: Not applicable.
- **Error**: Not applicable.
- **Disabled**: Tooltip does not render if the trigger is disabled.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="tooltip"`.
- **Required aria-* attributes**: Trigger must have `aria-describedby={tooltipId}`.
- **Keyboard Interaction Map**:
  - `Escape` → Dismisses the tooltip.
- **Screen Reader Announcement**: Reads the trigger element, then reads the tooltip content as description.

**Usage Rules**
- **SHOULD** be used to explain developer console options (e.g., hovering over "Invincibility" explains that the snake won't die on wall collisions).
- **MUST NOT** contain interactive elements like buttons or links.

**Do / Don't**
- **DO**: `<Tooltip content="Snake passes through walls"><Checkbox label="Invincible" ... /></Tooltip>`
- **DON'T**: `<Tooltip content="Click here to read the <a href='/rules'>Rules</a>"><Button>?</Button></Tooltip>`

---

### Badge

**Purpose**
A compact visual indicator used to display status, category, or count (e.g., difficulty level or score multiplier).

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `variant` | `'primary' \| 'secondary' \| 'accent' \| 'neutral'` | No | `'neutral'` | Visual style variant. |
| `children` | `React.ReactNode` | Yes | *None* | Badge text or content. |

**States**
- **Default**: Small, rounded pill. `primary` is Emerald background with white text; `secondary` is Rose background; `accent` is Blue background; `neutral` is grey background.
- **Hover**: Not applicable (static element).
- **Focus**: Not applicable.
- **Active**: Not applicable.
- **Loading**: Not applicable.
- **Error**: Not applicable.
- **Disabled**: Not applicable.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="status"` (if content updates dynamically).
- **Required aria-* attributes**: None.
- **Keyboard Interaction Map**: None (static element).
- **Screen Reader Announcement**: Reads the badge text contextually within its parent container.

**Usage Rules**
- **SHOULD** be used on the Game Board to display the current speed multiplier (e.g., "1.5x Speed").
- **MUST NOT** be used as an interactive button; use `Button` instead.

**Do / Don't**
- **DO**: `<Badge variant="accent">Speed: 1.25x</Badge>`
- **DON'T**: `<Badge variant="primary" onClick={handleReset}>Reset</Badge>`

---

### Avatar

**Purpose**
A visual representation of the player, displaying initials or a profile image.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `name` | `string` | Yes | *None* | Player's nickname used to generate initials. |
| `src` | `string` | No | `undefined` | Optional image URL. |
| `size` | `'sm' \| 'md' \| 'lg'` | No | `'md'` | Diameter of the avatar. |

**States**
- **Default**: Circular container. If `src` is provided, renders the image. If not, renders the first two letters of `name` over a generated background color based on name hash.
- **Hover**: Subtle scale-105 transition.
- **Focus**: Not applicable.
- **Active**: Not applicable.
- **Loading**: Displays a circular skeleton pulse.
- **Error**: Falls back to initials if image fails to load.
- **Disabled**: Not applicable.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="img"`.
- **Required aria-* attributes**: `aria-label={name}`.
- **Keyboard Interaction Map**: None.
- **Screen Reader Announcement**: Announces "Avatar of [Name]".

**Usage Rules**
- **SHOULD** be used in the Leaderboard table to represent players next to their scores.
- **MUST NOT** be used as a standalone button without an enclosing interactive element.

**Do / Don't**
- **DO**: `<Avatar name="Rahul" size="sm" />`
- **DON'T**: `<Avatar name="Rahul" onClick={openProfile} />` (Wrap in a `<button>` element instead).

---

### Card

**Purpose**
A content container that groups related information, such as high score details or game settings.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `children` | `React.ReactNode` | Yes | *None* | Card content. |
| `onClick` | `() => void` | No | `undefined` | Optional click handler if the card is interactive. |
| `className` | `string` | No | `""` | Additional Tailwind utility classes. |

**States**
- **Default**: White background (`color-surface`), subtle border `color-border`, rounded corners, and a light shadow.
- **Hover**: If interactive (`onClick` present), lifts slightly (`-translate-y-1`) and shadow deepens.
- **Focus**: If interactive, displays a high-contrast blue focus ring.
- **Active**: If interactive, scales down slightly.
- **Loading**: Displays a skeleton loading state inside.
- **Error**: Not applicable.
- **Disabled**: If interactive, disables hover effects and reduces opacity.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="region"` (if static) or `role="button"` (if interactive).
- **Required aria-* attributes**: `aria-disabled` (if interactive and disabled).
- **Keyboard Interaction Map**:
  - `Enter` / `Space` (if interactive) → Triggers `onClick`.
- **Screen Reader Announcement**: Reads all content inside the card.

**Usage Rules**
- **SHOULD** be used to display leaderboard entries or game mode options on the Main Menu.
- **MUST NOT** be used to group non-related layout sections.

**Do / Don't**
- **DO**: `<Card onClick={startClassicMode}><h3>Classic Mode</h3><p>Standard 20x20 grid.</p></Card>`
- **DON'T**: `<Card><h1>Snake Game</h1><nav><Link to="/play">Play</Link></nav></Card>` (Do not use Card as a main layout header/wrapper).

---

### Spinner

**Purpose**
An animated loading indicator.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `size` | `'sm' \| 'md' \| 'lg'` | No | `'md'` | Dimensions of the spinner. |
| `variant` | `'primary' \| 'secondary' \| 'accent'` | No | `'primary'` | Color scheme of the spinner. |

**States**
- **Default**: Circular SVG with an infinite rotation animation (`animate-spin`). `primary` uses `color-primary` (Emerald), `secondary` uses `color-secondary` (Rose), `accent` uses `color-accent` (Blue).
- **Hover/Focus/Active/Loading/Error/Disabled/Empty**: Not applicable (purely visual loading state).

**Accessibility**
- **ARIA Role**: `role="status"`.
- **Required aria-* attributes**: `aria-hidden="false"`.
- **Keyboard Interaction Map**: None.
- **Screen Reader Announcement**: Announces "Loading..." when mounted.

**Usage Rules**
- **SHOULD** be used inside buttons during async actions or when loading the leaderboard data.
- **MUST NOT** block the entire screen unless performing a critical initial load.

**Do / Don't**
- **DO**: `<Button isLoading={true}><Spinner size="sm" /> Saving...</Button>`
- **DON'T**: `<div className="fullscreen"><Spinner size="lg" /></div>` (Avoid full-screen blocking for simple local operations).

---

### EmptyState

**Purpose**
Displays a clear message and optional call-to-action when a container has no data to display.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `title` | `string` | Yes | *None* | Main header text. |
| `description` | `string` | Yes | *None* | Explanatory text. |
| `actionLabel` | `string` | No | `undefined` | Text for the CTA button. |
| `onAction` | `() => void` | No | `undefined` | Callback for the CTA button. |

**States**
- **Default**: Centered layout with a greyed-out icon, large text, and a primary CTA button if provided.
- **Hover/Focus/Active/Loading/Error/Disabled**: Inherited by the internal CTA Button component.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="region"`.
- **Required aria-* attributes**: None.
- **Keyboard Interaction Map**: None (except inside the CTA button).
- **Screen Reader Announcement**: Announces the title and description when mounted.

**Usage Rules**
- **SHOULD** be used on the Leaderboard screen (`SCR-004`) when no local high scores have been recorded yet.
- **MUST NOT** be used as a loading placeholder; use `Spinner` instead.

**Do / Don't**
- **DO**: `<EmptyState title="No High Scores Yet" description="Be the first to set a record!" actionLabel="Play Now" onAction={goToPlay} />`
- **DON'T**: `<EmptyState title="Loading Scores" description="Please wait..." />` (Use Spinner instead).

---

### ErrorBoundary

**Purpose**
A React error boundary component that catches runtime rendering errors and displays a fallback UI instead of crashing the entire app.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `children` | `React.ReactNode` | Yes | *None* | Component tree to monitor. |
| `fallback` | `React.ReactNode` | No | `undefined` | Custom UI to render on crash. |

**States**
- **Default**: Renders `children` normally.
- **Error**: Catches a JavaScript error, prevents crash propagation, and renders the fallback UI (or a default error card with a "Reload" button).
- **Hover/Focus/Active/Loading/Disabled/Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="alert"`.
- **Required aria-* attributes**: None.
- **Keyboard Interaction Map**: None.
- **Screen Reader Announcement**: Announces "An unexpected error occurred. Please reload the page."

**Usage Rules**
- **SHOULD** wrap the core `GameBoard` component to handle unexpected game loop or coordinate calculation crashes gracefully.
- **MUST NOT** be used to handle expected API or form validation errors; handle those inline.

**Do / Don't**
- **DO**: `<ErrorBoundary fallback={<GameCrashFallback />}><GameBoard /></ErrorBoundary>`
- **DON'T**: `<ErrorBoundary><Input id="name" ... /></ErrorBoundary>` (Do not use for form validation errors).

---

### GameBoard

**Purpose**
The core gameplay grid that renders the active 20x20 Snake game board, including the snake, food, obstacles, and active game state.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `gridSize` | `number` | No | `20` | Size of the grid (v1 is strictly 20x20). |
| `snake` | `Array<{ x: number; y: number }>` | Yes | *None* | Array of coordinates representing the snake's body segments. |
| `food` | `{ x: number; y: number }` | Yes | *None* | Coordinate of the active food item. |
| `obstacles` | `Array<{ x: number; y: number }>` | No | `[]` | Array of coordinate obstacles (for future extensibility). |
| `isPaused` | `boolean` | Yes | *None* | Flag indicating if the game is currently paused. |
| `isGameOver` | `boolean` | Yes | *None* | Flag indicating if the game is over. |

**States**
- **Default (Playing)**: Renders a 20x20 grid using CSS Grid. Grid cells are styled with a subtle border (`color-border`). The snake segments are rendered in `color-primary` (Emerald) with rounded corners on the head. Food is rendered in `color-secondary` (Rose) with a pulsing animation.
- **Paused**: The board remains fully visible, but a semi-transparent overlay is displayed with a "PAUSED" label and resume options.
- **Game Over**: The board is dimmed, and the Game Over modal is overlayed.
- **Hover**: Not applicable.
- **Focus**: Displays a subtle border ring around the board container indicating it is capturing keyboard inputs.
- **Active**: Not applicable.
- **Loading**: Not applicable.
- **Error**: Handled by parent ErrorBoundary.
- **Disabled**: Not applicable.
- **Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="application"`.
- **Required aria-* attributes**: `aria-label="Snake Game Board"`, `aria-describedby="game-instructions"`.
- **Keyboard Interaction Map**:
  - `ArrowUp` / `W` → Queue direction change to UP.
  - `ArrowDown` / `S` → Queue direction change to DOWN.
  - `ArrowLeft` / `A` → Queue direction change to LEFT.
  - `ArrowRight` / `D` → Queue direction change to RIGHT.
  - `Space` / `P` → Toggle pause/resume.
- **Screen Reader Announcement**: Announces "Game Started. Use arrow keys to move." Announces "Game Paused" or "Game Over. Final score: [Score]" when states change.

**Usage Rules**
- **SHOULD** be used exclusively on the Game Board screen (`SCR-003`).
- **MUST NOT** be used on static screens like the Main Menu or Leaderboard.

**Do / Don't**
- **DO**: `<GameBoard snake={snakeCoords} food={foodCoord} isPaused={paused} isGameOver={gameOver} />`
- **DON'T**: `<GameBoard snake={[]} food={{x:0, y:0}} isPaused={false} isGameOver={false} />` (Do not render with dummy/empty coordinates).

---

### ScoreBoard

**Purpose**
Displays the current game score, high score, and current speed multiplier during gameplay.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `currentScore` | `number` | Yes | *None* | Player's current score in the active session. |
| `highScore` | `number` | Yes | *None* | Highest score achieved locally. |
| `speedMultiplier` | `number` | Yes | *None* | Current speed scaling factor (e.g., `1.0`, `1.25`, `1.5`). |
| `playerName` | `string` | Yes | *None* | Nickname of the active player. |

**States**
- **Default**: A horizontal bar displayed above the GameBoard containing styled widgets for each metric.
- **Score Increase**: The current score digit triggers a brief scale-up animation (`scale-125 duration-100`) when food is eaten.
- **New High Score**: When `currentScore` exceeds `highScore`, the High Score widget flashes in `color-accent` (Blue) and displays a "NEW!" badge.
- **Hover/Focus/Active/Loading/Error/Disabled/Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="status"`.
- **Required aria-* attributes**: `aria-live="polite"`.
- **Keyboard Interaction Map**: None.
- **Screen Reader Announcement**: Announces "Score: [Score]" when the score increases by 10 points, and "New High Score!" when the high score is broken.

**Usage Rules**
- **SHOULD** be placed directly above the `GameBoard` component on `SCR-003`.
- **MUST NOT** be used to display leaderboard tables; use `LeaderboardTable` instead.

**Do / Don't**
- **DO**: `<ScoreBoard currentScore={score} highScore={highScore} speedMultiplier={speed} playerName={name} />`
- **DON'T**: `<ScoreBoard currentScore={score} highScore={highScore} speedMultiplier={1} playerName="" />` (Do not render with empty player names).

---

### SwipeZone

**Purpose**
An invisible overlay that captures touch swipe gestures on mobile devices and translates them into snake movement directions.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `onSwipe` | `(direction: 'UP' \| 'DOWN' \| 'LEFT' \| 'RIGHT') => void` | Yes | *None* | Callback triggered when a swipe gesture is detected. |
| `children` | `React.ReactNode` | Yes | *None* | Typically wraps the GameBoard component. |

**States**
- **Default**: Invisible wrapper overlaying the game board area.
- **Active Swipe**: Displays a subtle, transient radial gradient feedback effect at the touch coordinates to show swipe direction.
- **Hover/Focus/Loading/Error/Disabled/Empty**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="presentation"`.
- **Required aria-* attributes**: None.
- **Keyboard Interaction Map**: None (touch-only gesture capture).
- **Screen Reader Announcement**: None.

**Usage Rules**
- **SHOULD** wrap the `GameBoard` on `SCR-003` to enable seamless mobile play.
- **MUST NOT** block pointer events for buttons or interactive overlays inside the game screen.

**Do / Don't**
- **DO**: `<SwipeZone onSwipe={handleSwipe}><GameBoard ... /></SwipeZone>`
- **DON'T**: `<SwipeZone onSwipe={handleSwipe}><Button onClick={pause}>Pause</Button></SwipeZone>` (Do not wrap critical interactive buttons directly if it interferes with click actions).

---

### LeaderboardTable

**Purpose**
Displays the top 10 local high scores with player names, scores, and formatted timestamps.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `scores` | `Array<{ name: string; score: number; timestamp: string }>` | Yes | *None* | Array of score entries. |

**States**
- **Default**: Renders a clean, high-contrast table. The top 3 entries feature custom rank badges (Gold, Silver, Bronze).
- **Empty**: Renders the `EmptyState` component if the `scores` array is empty.
- **Hover**: Table rows highlight slightly on hover.
- **Focus/Active/Loading/Error/Disabled**: Not applicable.

**Accessibility**
- **ARIA Role**: `role="table"`.
- **Required aria-* attributes**: None.
- **Keyboard Interaction Map**: None.
- **Screen Reader Announcement**: Reads the table headers and rows sequentially.

**Usage Rules**
- **SHOULD** be used on the Leaderboard screen (`SCR-004`).
- **MUST NOT** be used to display active game scores; use `ScoreBoard` instead.

**Do / Don't**
- **DO**: `<LeaderboardTable scores={localHighScores} />`
- **DON'T**: `<LeaderboardTable scores={[]} />` (Ensure empty state is handled gracefully inside the component).

---

### DeveloperConsole

**Purpose**
A developer-only control panel to toggle cheats (invincibility, speed overrides, instant score boosts) for QA testing.

**Props**
| Prop | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `invincible` | `boolean` | Yes | *None* | Current state of invincibility cheat. |
| `onToggleInvincibility` | `(val: boolean) => void` | Yes | *None* | Callback to toggle invincibility. |
| `speedOverride` | `number` | Yes | *None* | Current speed override value (ms per tick). |
| `onChangeSpeedOverride` | `(val: number) => void` | Yes | *None* | Callback to change speed override. |
| `onInstantScoreBoost` | `() => void` | Yes | *None* | Callback to trigger instant score boost (+10 points). |

**States**
- **Default**: Renders inside a Card with clear warning styling (e.g., amber borders and "Developer Mode" headers).
- **Cheat Active**: Toggles flash to indicate a cheat is active.
- **Hover/Focus/Active/Loading/Error/Disabled/Empty**: Managed by individual sub-controls (Toggle, Input).

**Accessibility**
- **ARIA Role**: `role="region"`.
- **Required aria-* attributes**: `aria-label="Developer Cheat Console"`.
- **Keyboard Interaction Map**: Standard form control keyboard navigation.
- **Screen Reader Announcement**: Announces "Developer Console loaded" when mounted.

**Usage Rules**
- **SHOULD** be rendered strictly on the Developer Console screen (`SCR-006`).
- **MUST NOT** be accessible or visible to standard players in production builds without navigating to the specific developer route.

**Do / Don't**
- **DO**: `<DeveloperConsole invincible={cheatInvincible} onToggleInvincibility={setCheatInvincible} ... />`
- **DON'T**: `<DeveloperConsole ... />` (Do not render this on the main game board screen `SCR-003`).

---

## Files To Create/Edit

Here is the plan for creating and editing the component files in the React Vite project structure:

| File Path | Action | Description / Why It Is Needed |
| :--- | :--- | :--- |
| `src/components/ui/Button.tsx` | Create | Base interactive button with full design system variants and accessibility. |
| `src/components/ui/Input.tsx` | Create | Text input component for player nickname entry. |
| `src/components/ui/TextArea.tsx` | Create | Multi-line text input for developer console logs. |
| `src/components/ui/Select.tsx` | Create | Dropdown component for visual theme selection. |
| `src/components/ui/Checkbox.tsx` | Create | Checkbox component for developer console cheat toggles. |
| `src/components/ui/Radio.tsx` | Create | Radio button component for selecting game options. |
| `src/components/ui/Toggle.tsx` | Create | Sliding switch component for sound and theme toggles. |
| `src/components/ui/Modal.tsx` | Create | Overlay dialog for Game Over and Pause states. |
| `src/components/ui/Drawer.tsx` | Create | Sliding panel for mobile settings and leaderboards. |
| `src/components/ui/Toast.tsx` | Create | Transient notification component for high scores and achievements. |
| `src/components/ui/Tooltip.tsx` | Create | Hover-based explanatory tooltip for developer options. |
| `src/components/ui/Badge.tsx` | Create | Compact status pill for speed multipliers and ranks. |
| `src/components/ui/Avatar.tsx` | Create | Player avatar initials display for leaderboards. |
| `src/components/ui/Card.tsx` | Create | Standard card container for menus and options. |
| `src/components/ui/Spinner.tsx` | Create | Standard loading spinner for async actions. |
| `src/components/ui/EmptyState.tsx` | Create | Placeholder state for empty leaderboard tables. |
| `src/components/ui/ErrorBoundary.tsx` | Create | React error boundary to catch and display game loop crashes. |
| `src/components/game/GameBoard.tsx` | Create | The 20x20 CSS grid rendering the active snake game. |
| `src/components/game/ScoreBoard.tsx` | Create | Active score, high score, and multiplier display. |
| `src/components/game/SwipeZone.tsx` | Create | Touch gesture swipe wrapper for mobile controls. |
| `src/components/game/LeaderboardTable.tsx`| Create | Table displaying the top 10 local high scores. |
| `src/components/game/DeveloperConsole.tsx` | Create | QA cheat interface for invincibility and speed overrides. |