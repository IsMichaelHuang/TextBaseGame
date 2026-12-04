# Screen tasks (8 to 13)

Part of [pixel-rebuild.md](pixel-rebuild.md). Its global constraints
apply to each task, and so do the five steps at the top of the
[foundation tasks](pixel-rebuild-tasks-foundation.md).

The visual reference is `docs/reference/character-sheet.html`. Open it in
a browser. It is throwaway code: copy its shapes and colors, not its
style.

## Task 8: Shape renderer

**Files:** `src/art/materials.ts`, `src/art/render.ts`,
`src/art/render.test.ts`, `src/test/approved-sheet.ts`,
`src/ui/bitmap.ts`.

**Produces**

```ts
export type Ramp = readonly [shadow: string, base: string, light: string]
export const OUTLINE = '#1b1126'
export const MATERIALS: Record<MaterialId, Ramp>   // 25 from the sheet
export type ShapeKind = 'ellipse' | 'limb' | 'polygon'
export interface ShapeOptions {
  shade?: [number, number]   // default [2, 1.3]
  light?: [number, number]   // default [1.1, 1.1]
  flat?: 0 | 1 | 2           // one tone only
  noLine?: boolean           // no inner outline
}
export type Shape = readonly [ShapeKind, MaterialId, readonly number[],
  ShapeOptions?]
export type Dot = readonly [x: number, y: number, w: number, h: number,
  color: string]
export interface SpriteDef {
  width: number; shapes: readonly Shape[]; dots: readonly Dot[]
}
export interface Bitmap {
  width: number; height: number; pixels: readonly (string | null)[]
}
export const SPRITE_HEIGHT = 76
export function renderSprite(def: SpriteDef): Bitmap

// bitmap.ts: an empty canvas if the browser gives no 2D context
export function toCanvas(bitmap: Bitmap): HTMLCanvasElement

// approved-sheet.ts: name on the sheet to pixels, for tests only
export function approvedBitmaps(): Map<string, Bitmap>
```

**Decisions**

- The algorithm is `inS` and `draw` in the character sheet, with clear
  names. Keep its offsets and its merge down to 15 colors, because task 9
  compares pixels.
- `approvedBitmaps` cuts the sheet script at `function street` and runs
  that part with `node:vm`. A fake `document` records the `fillRect`
  calls. An empty cut, or a number of people other than 14, is an error. It
  returns plain arrays and lowercase colors.

**Tests**

- One ellipse has an outline around it, a light pixel at the top left,
  and a shadow pixel at the bottom right.
- A later shape draws a line where it covers an earlier one, and
  `noLine` removes that line.
- 8 materials in one sprite give at most 15 colors, and `OUTLINE` stays.
- The same definition gives the same pixels twice.
- Look 1 equals its approved version in every pixel.

**Commit:** `Add the 16-bit sprite renderer`

## Task 9: The approved cast

**Files**

- In `src/art/sprites/`: `parts.ts` (legs, head, face, suit),
  `players.ts`, `scouts.ts`, `index.ts`, and one file each for
  `taxcula.ts`, `techlead.ts`, `officer.ts`, `demi.ts`, `manager.ts`.
- The test is `src/art/sprites/cast.test.ts`.
- The sheet page is `sheet.html` with `src/sheet.ts`.

**Produces**

```ts
export type SpriteId = 'look-1' | 'look-2' | 'look-3' | 'look-4'
  | 'look-5' | 'look-6' | 'taxcula' | 'techlead' | 'officer' | 'demi'
  | 'scout-leader' | 'scout' | 'sarah' | 'manager'
export const SPRITES: Record<SpriteId, SpriteDef>
export function getSprite(id: SpriteId, pose?: string): Bitmap
```

**Decisions**

- `getSprite` renders on the first use and keeps the result. A pose that
  does not exist gives the standing sprite.
- `sheet.html` shows every sprite at 3 times its size. `npm run dev`
  serves it, and the production build does not include it.

**Tests**

- Each of the 14 sprites equals its approved version in every pixel. The
  test matches them by name.
- Each width is 48 to 60. Each scout is 70 to 80 percent as tall as the
  manager.
- Each sprite has 15 colors or fewer, and no pixel on the left or right
  edge of its frame. The hair of Look 3 touches the top, as approved.

**Commit:** `Add the 14 approved characters`

## Task 10: Stage and first scene

**Files:** `src/art/scenes/sky.ts`, `src/art/scenes/street.ts`,
`src/art/scenes/glyphs.ts`, `src/art/scenes/tax-alley.ts`,
`src/art/scenes/index.ts`, `src/art/staging.ts`, `src/ui/motion.ts`,
`src/ui/stage.ts`, and tests for the art files.

**Produces**

```ts
export interface Painter {
  rect(x: number, y: number, w: number, h: number, color: string): void
}
export type SceneId = 'title' | 'crossroads' | 'tax-alley'
  | 'trash-alley' | 'police-street' | 'downtown' | 'cookie-table'
  | 'restaurant' | 'hired' | 'rejected' | 'jail'
export type Scene = (p: Painter) => void
export const SCENES: Record<SceneId, Scene>
export interface Actor {
  who: 'player' | 'other' | 'extra'
  sprite: SpriteId; x: number; flip: boolean
}
export interface View { scene: SceneId; actors: Actor[] }
export function staging(state: GameState): View
export function speakerSprite(speaker: Speaker, state: GameState):
  SpriteId | null              // null for the narrator

// motion.ts: the system setting, and the player's own choice
export interface Motion {
  on: boolean
  toggle(): void
  onChange(listener: (on: boolean) => void): void
}
export function createMotion(): Motion

// stage.ts
export interface Stage {
  show(view: View): void
  setPoses(poses: Poses): void
}
export function createStage(canvas: HTMLCanvasElement,
  motion: Motion): Stage
```

**Decisions**

- `sky.ts` holds the sky, sun, clouds and hills. `street.ts` holds the
  building, palm, sidewalk and road. `glyphs.ts` holds pixel text.
- `tax-alley` copies the street of the sheet.
- Other scenes point to `tax-alley` until tasks 14 and 15.
- Other people stand at the left and face right. The player stands at the
  right, flipped, because a flip mirrors text such as "EX-".
- The result scene is `jail`, `hired` or `rejected`.
- Idle: the top 47 rows move down 1 pixel every 520 ms. With motion off
  they stay still.
- A 520 ms timer draws the idle frames. The stage uses
  `requestAnimationFrame` only while an effect runs. A hidden tab stops
  both, and a visible tab starts them again.
- The canvas has `aria-hidden`, because the text tells the same story.
- `speakerSprite` gives the scout leader for `scout`.
- Scenes and sprites render once and stay in a cache.

**Tests**

- A fake painter proves that `tax-alley` covers all 320 by 180 pixels.
- `staging` gives the correct scene for each room and each result, and
  the sprite of the chosen look.
- Every actor stays inside the canvas, and no two actors overlap by more
  than 12 pixels.

**Commit:** `Add the stage and the first street scene`

## Task 11: Dialogue and choices

**Files:** `src/ui/dialogue.ts`, `src/ui/choices.ts`, and jsdom tests.

**Produces**

```ts
export interface DialogueOptions {
  instant: boolean                     // reduced motion
  onLine?(line: Line): void
  onLetter?(speaker: Speaker): void
}
export interface Dialogue {
  play(lines: Line[], options: DialogueOptions): Promise<void>
}
export function createDialogue(root: HTMLElement,
  names: Record<Speaker, string>): Dialogue
export interface Choices {
  ask(choices: Choice[]): Promise<string>
}
export function createChoices(root: HTMLElement): Choices
```

**Decisions**

- One letter every 10 ms, and at most 1.2 seconds per line. The length
  comes from the elapsed time, so a hidden tab catches up in one step.
- The first press of "Next" shows the full line, and the second one goes
  to the next line. After the last line, `play` resolves with no extra
  press.
- The box has its full size from the first letter, because the rest of
  the line is there but invisible. Buttons do not move under a finger.
- The typed text has `aria-hidden`. A live region (text that a screen
  reader speaks) gets "Name: full line" at once. It is hidden from view
  only, not with `display: none`.
- "Next" is one button that stays on the page and has focus while lines
  play.
- Choices are `<button>` elements in a group. The last line is the label
  of the group. When the choices appear, the first one gets focus.
- New choices ignore all input for 300 ms, so that a fast double press on
  "Next" never picks a choice.
- Arrow keys move the focus. Keys 1 to 9 pick a choice, but only while
  the focus is inside the list, because WCAG 2.1.4 asks for that.
- `ask` ignores key repeat, and resolves once.

**Tests**

- The tests use fake timers, and attach the box to the page.
- Two fast clicks on a choice resolve once, with the first id.
- A click 100 ms after the choices appear does nothing. A click after 300
  ms picks.
- The first choice gets focus, and arrow keys move it. Key 2 picks only
  while the focus is in the group.
- The live region has the speaker and the full line before typing ends.
- A `keydown` with `repeat: true` does nothing.
- "Next" first completes a line, and then moves on.
- `instant` shows the full line with no timer.
- A line with `<img src=x>` shows as text, and adds no element.
- `onLine` runs once per line, in order.
- After 10 seconds in one timer step, the line is complete and correct.

**Commit:** `Add the dialogue box and the choice list`

## Task 12: Title, form and score card

**Files:** `src/ui/title.ts`, `src/ui/form.ts`, `src/ui/scorecard.ts`,
and jsdom tests.

**Produces**

```ts
export function showTitle(root: HTMLElement): Promise<void>
export function askProfile(root: HTMLElement,
  previous?: Profile): Promise<Profile>
export function showScorecard(root: HTMLElement, state: GameState,
  options: { instant: boolean; onRow?(): void }): Promise<void>
```

**Decisions**

- The title has the disclaimer (179 to 183), the credit "Michael Huang,
  July 29, 2021", a "Play" button and a "How to play" button. The help
  text is: "To play this game, pick the option that you desire. Have fun,
  and good luck at getting to, and getting accepted at, your job
  interview."
- The form uses labels, two text fields, and radio groups. The looks are
  radio buttons with sprite pictures. Each name describes the look, for
  example "Look 1: brown hair, navy suit".
- "Play again" fills the form with the previous answers, because a small
  change shows how unfair the score is. They stay in memory only.
- Names use `unicode-bidi: isolate` and `overflow-wrap: anywhere`.
- An error shows next to its field, with `aria-describedby`, and the
  first bad field gets focus.
- The score card shows each row as "+3 Likable" or "+0 Likable", then
  the total as "5 points, 6 needed", then the achievements. After jail
  it shows only the achievements. Rows appear one at a time, every 350
  ms, and all at once with `instant`.
- A press on "Play again" resolves the score card.
- Focus: the form focuses the name, and the score card its heading.

**Tests**

- The title shows the disclaimer, the credit, and the help text after a
  press on "How to play".
- An empty form shows errors, and focuses the name field. Each error is
  linked with `aria-describedby`.
- A previous profile fills each field.
- A correct form returns the parsed profile.
- The name `<b>Al</b>` shows as typed on the score card.
- After jail there is no points row.
- With 8 points, the total reads "8 points, 6 needed".

**Commit:** `Add the title, the character form and the score card`

## Task 13: Playable game

**Files:** `src/ui/app.ts`, `src/ui/hud.ts`, `src/main.ts`,
`src/style.css`, `index.html`, `vite.config.ts`,
`e2e/play.ts` (helpers), `e2e/runs.spec.ts`,
`e2e/access.spec.ts`, `e2e/layout.spec.ts`.

**Consumes:** `createEngine(ROOMS)`, `staging`, `createStage`, and the UI
of tasks 11 and 12.
**Produces**

```ts
export function startApp(root: HTMLElement): void

// hud.ts: the top bar with the room title, money and hearts
export interface Hud {
  set(state: GameState): void
  apply(cue: Cue, state: GameState): void
}
export function createHud(root: HTMLElement): Hud
```

**Decisions**

- The loop is: title, form, then step by step until `result`, then the
  score card, then "Play again" to the form.
- The top bar shows the room title as an `h2`, and the money. In the
  fight it also shows both health values as hearts, with a text version.
- The bar does not show a result before its line. `apply` updates the
  money on `coins` and `cookie`, TechLead's health on `hit`, and the
  player's health on `hurt`. After the last line of a step,
  `set` runs. The live region says "You have $40" after a money change.
- A "Motion" button sits in the top bar, with `aria-pressed`. Motion off
  also means that text appears at once.
- The font is Jersey 15. The canvas uses `image-rendering: pixelated`.
  Its size and the text size now follow the window. See
  `docs/plans/fit-the-window.md`.
- Buttons and radio buttons are at least 24 pixels high (44 where the
  window has room), with `touch-action: manipulation`. Text has a
  contrast of 4.5 to 1 or more, and borders and focus rings 3 to 1 or
  more.
- The production build adds a Content-Security-Policy tag (a rule for
  what the page can load) with `default-src 'self'`.
- The browser helpers turn reduced motion on. Only tests about motion
  leave it off.
- The page works at 320 pixels wide and with a low window. It has no
  scroll, and no box inside it scrolls. See
  `docs/plans/fit-the-window.md`.

**Tests**

- `runs.spec.ts`:
  - Win: Ann, female, Asian, likable, north, tweet, run, 8 times cookie
    1. The page shows "Chicken Dinner" and "6 points, 6 needed".
  - Rejection: Zed, male, white, not likable, west, run. The page shows
    "You Lose".
  - Jail: Zed, male, Asian, south, four nonsense answers. The page shows
    "You Lose" and no points row.
  - "Play again" goes to the form with the old answers, and the next game
    starts at $0.
  - After the win run, the score card says "Money left: $20".
  - The page sends no request to another site. After it loads, it can
    only load its own font files. The console has no error, also none
    from the Content-Security-Policy.
- `access.spec.ts`: the win run works with the keyboard only. axe finds
  no WCAG 2.2 AA problem on the title, form, room, shop and score card.
- `access.spec.ts` also makes sure that the focus is never on the page
  body after a step.
- `layout.spec.ts`: at 320 by 640, 375 by 667, 667 by 375 and 320 by 256
  there is no sideways scroll, and cookie 11 can be clicked. At 320 by
  256 the page may scroll. `fit.spec.ts` proves no scroll at the larger
  sizes (see `docs/plans/fit-the-window.md`).
- A double click on "Continue" never skips a room, with motion on and
  with motion off.

**Commit:** `Make the game playable from title to score card`
