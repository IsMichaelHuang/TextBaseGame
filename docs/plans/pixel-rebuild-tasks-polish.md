# Polish tasks (14 to 20)

Part of [pixel-rebuild.md](pixel-rebuild.md). Its global constraints
apply to each task, and so do the five steps at the top of the
[foundation tasks](pixel-rebuild-tasks-foundation.md). The types come from the
[screen tasks](pixel-rebuild-tasks-screen.md).

## Task 14: Outdoor scenes

**Files:** `src/art/scenes/title.ts`, `crossroads.ts`, `trash-alley.ts`,
`police-street.ts`, `downtown.ts`, and the `index.ts` table.

**Decisions**

- Title: the Hollywood hills and sign, large, with the game name.
- Crossroads: four streets that leave from one corner, with a signpost.
- Trash alley: narrow brick walls, a dumpster, bags, and a laptop box.
- Police street: a parked patrol car and a crossing.
- Downtown: a theater with a lit sign, and a frozen yogurt shop.

**Tests:** the coverage test of task 10 runs over each entry of
`SCENES`. The five scenes of this task and `tax-alley` are six different
functions.

**Commit:** `Add the outdoor scenes`

## Task 15: Indoor and ending scenes

**Files:** `src/art/scenes/cookie-table.ts`, `restaurant.ts`,
`hired.ts`, `rejected.ts`, `jail.ts`, the `index.ts` table, and
`e2e/speed.spec.ts`.

**Decisions**

- Cookie table: a table with boxes in front of the restaurant.
- Restaurant: a counter, a menu board and a fryer. The sign says
  "McDonald" in plain pixel text.
- Hired: the counter with balloons. Rejected: the street in rain. Jail:
  a cell with a bunk and a small window.
- The stage marks each first paint with
  `performance.measure('scene:<id>')`.

**Tests**

- All 11 entries of `SCENES` are different functions.
- `speed.spec.ts` slows the processor down 4 times, as on a cheap phone.
  It plays a win, a rejection by the east street, and a jail run. The
  names of the `scene:*` measures equal the 11 scene ids, and each
  measure is under 500 ms.

**Commit:** `Add the indoor and ending scenes`

## Task 16: Poses, then stop

**Files:** `src/art/sprites/poses-players.ts`,
`src/art/sprites/poses-cast.ts`, `src/art/sprites/poses.test.ts`,
`src/art/sprites/index.ts`, `src/sheet.ts`.

**Produces:** `POSES: Partial<Record<SpriteId, Record<string,
SpriteDef>>>`.

**Decisions**

- `hit` for Taxcula and TechLead. `kick`, `hurt`, `cheer` and `sad` for
  each player look, from shared parts. `grab` and `scared` for Demi.
  `angry` for the officer. `nod` and `shake` for the manager. That is 31
  poses. Each one has a line in the story that uses it.
- `getSprite` reads `POSES`.
- A pose moves limbs and changes the face. It keeps the materials.
- `sheet.html` shows each pose beside its standing sprite.

**Tests:** the color and edge tests of task 9, for each pose. Each pose
differs from its standing sprite. A typed-out list of all 31 poses exists
in `POSES`.

**Commit:** `Add the hit and reaction poses`

**Gate:** send Michael a picture of the pose sheet. Task 19 waits for an
explicit yes for each pose.

## Task 17: Visual effects

**Files:** `src/fx/fx.ts`, `src/fx/effects.ts`, and tests.

**Produces**

```ts
export function shakeAt(ms: number): { x: number; y: number }
export interface Particle {
  x: number; y: number; vx: number; vy: number; color: string
}
export function burst(kind: 'coins' | 'confetti', x: number, y: number,
  random: () => number): Particle[]
export function advance(parts: Particle[], ms: number): Particle[]
export function wipeCells(progress: number): [number, number][]

// effects.ts
export interface Effects {
  shake: boolean; flash: boolean; burst: 'coins' | 'confetti' | null
  overlay: 'bars' | 'gray' | null; pile: boolean
}
export function effectsFor(cue: Cue, motionOn: boolean): Effects
export function canFlash(now: number, last: number): boolean
```

**Decisions:** `advance` uses at most 50 ms per call, so a hidden tab
cannot cause a jump. Wipe cells are 20 by 20 pixels. `canFlash` needs 500
ms between two flashes, which stays below three flashes in one second.

**Tests:** the shake is 0 after 320 ms. `advance` with 10,000 ms equals
`advance` with 50 ms. All coins leave the canvas within 5 seconds. The
wipe covers no cell at 0 and all 144 cells at 1, and never loses a cell
in between. `burst` works with random values 0 and 0.999. With motion
off, `effectsFor` gives no shake, flash or burst for any cue, but keeps
the bars, the gray scene and the cookie pile.

**Commit:** `Add shake, particles and the room wipe`

## Task 18: Sound and mute

**Files:** `src/audio/sound.ts`, `src/ui/mute.ts`, and jsdom tests.

**Produces**

```ts
export interface Sound {
  unlock(): void
  blip(speaker: Speaker): void
  play(cue: Cue): void
  tick(): void                  // one score row
  muted: boolean
}
export interface SoundParts {
  storage(): Storage
  audio(): AudioContext
}
export function createSound(parts: SoundParts): Sound
export function createMuteButton(root: HTMLElement, sound: Sound): void
```

**Decisions**

- Square and triangle waves and short noise, at a low volume. Each
  speaker has one pitch. `rejected` is a sad slide, and `hired` is a
  short fanfare. The builder picks the rest.
- `blip` sounds for each third letter, and never for a space.
- `unlock` makes the audio on the first press, and wakes it on each later
  press, because Safari on iPhone can stop it. A hidden tab pauses it.
- The mute setting is in `localStorage` under `job-interview:muted`.
- Each storage call and the audio start are inside `try`, and a failure
  means a silent game.
- The button has the name "Sound" and `aria-pressed`.

**Tests:** a fake audio object counts its oscillators. Storage that
throws does not break `createSound`. Audio that throws does not break
`unlock`, `blip` or `play`. Muted sound makes no oscillator. `unlock`
wakes suspended audio. The setting survives a second `createSound`. These
tests prove the logic, and the main agent listens to the real sound.

**Commit:** `Add sound effects and a mute button`

## Task 19: Connect the juice

**Needs:** Michael's approval of the poses from task 16.

**Files:** `src/ui/stage.ts`, `src/ui/stage-effects.ts`,
`src/ui/app.ts`, `src/ui/hud.ts`, `src/ui/dialogue.ts`,
`src/ui/portrait.ts`, `src/style.css`, `e2e/juice.spec.ts`.

**Produces**

- `Stage.cue(cue: Cue, state: GameState): void`
- `Stage.show(view: View): void`. If the scene changes, it starts the
  wipe, and it swaps the scene while the wipe covers everything. The
  dialogue does not wait for it, so that the focus is never lost.
- `portrait(id: SpriteId): HTMLCanvasElement`, the head of a sprite.

**Decisions**

- `onLine` sets the poses of the line, and sends its cue to the stage, the
  top bar and the sound. `onLetter` sends each letter to `blip`.
- `hit`: shake, and a 130 ms white flash on the other person only.
- `hurt`: shake, and a heart in the top bar breaks.
- `coins`: coins fly to the top right corner of the canvas, below the
  counter, and the counter ticks.
- `cookie`: a box drops onto the pile, and the counter ticks. The pile
  shows `cart.boxes` boxes.
- `jail`: bars drop over the canvas with a shake.
- `hired`: confetti. `rejected`: the scene turns gray.
- A pose lasts until the next line.
- The dialogue box shows a portrait: the head of the speaker, cut from
  the sprite.
- Each score row plays a short tick, through `onRow` and `Sound.tick`.
- With motion off there is no shake, flash, wipe, particle, typing or
  counting. Poses, portraits and sound still work.

**Tests**

- With motion off, two pictures of the canvas, 600 ms apart, are equal,
  and each line is complete at once. With motion on, they differ.
- The "Motion" button changes this in the middle of a game.
- With motion on, the money counter ends at $40 after the kick.
- Muted in the middle of a game, the page makes no new oscillator.
- With motion on, a full win run ends on the score card.
- The axe tests still pass.

**Commit:** `Connect animation and sound to the story`

## Task 20: Deploy workflow and final docs

**Files:** `.github/workflows/deploy.yml`, `README.md`,
`docs/preview/game.png`, `scripts/preview.ts`, `scripts/dist.test.ts`.

**Decisions**

- Copy the `ci` and `deploy` jobs of the portfolio. Leave out the
  schedule, the pinned repositories and the keepalive job.
- `scripts/preview.ts` plays to Count Taxcula and saves the README
  picture. It prints one line, and has a `// what:` comment.
- The README has the play link, the picture, the commands and the folder
  map. The page has a description for link previews.

**Tests:** `scripts/dist.test.ts` reads the result of `npm run build`.
Every asset path in `dist/index.html` starts with `/TextBaseGame/`. The
`dist/` folder has no `sheet.html`. Each font path in the built CSS stays
inside `/TextBaseGame/`. `pretest` builds first.

**Commit:** `Add the GitHub Pages workflow and the final README`

Michael turns on GitHub Pages in the repository settings, or tells the
main agent to do it.
