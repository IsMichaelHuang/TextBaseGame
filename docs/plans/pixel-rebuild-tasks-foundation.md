# Foundation tasks (1 to 3)

Part of [pixel-rebuild.md](pixel-rebuild.md). Its global constraints
apply to each task. Line numbers point to `git show legacy:main.cpp`.

Each task follows the same steps, so the tasks list only what differs:

- [ ] Write the tests that the task names, and empty exports, so that
      each test fails on its own check and not on an import.
- [ ] Run `npx vitest run <test file>`. They fail for the expected
      reason.
- [ ] Write the code.
- [ ] Run `npm run verify`. It ends with exit code 0.
- [ ] Commit with the message that the task names.

## Task 1: Web toolchain

**Files**

- Create the package files: `package.json`, `package-lock.json`, `.nvmrc`.
- Create the tool files: `.gitignore`, `tsconfig.json`,
  `tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.test.json`,
  `vite.config.ts`.
- Create the check files: `eslint.config.js`, `playwright.config.ts`,
  `scripts/check-limits.sh`, `.github/workflows/ci.yml`.
- Create the page files: `index.html`, `src/main.ts`, `src/style.css`.
- Create the tests: `e2e/smoke.spec.ts`, `scripts/check-limits.test.ts`.
- Create the docs: `README.md`, `CLAUDE.md`.
- Delete: `main.cpp`, `.DS_Store`

**Decisions**

- Copy each configuration file from `~/projects/personal/portfolio` and
  remove the React parts. Keep the same versions and pinned action SHAs.
- Vite `base` is `/TextBaseGame/`. Playwright uses port 4174, so that it
  never reuses a running portfolio server.
- Vitest uses the `node` environment. A UI test asks for jsdom with
  `// @vitest-environment jsdom` on line 1.
- `tsconfig.test.json` covers `src/test/` and `src/**/*.test.ts`, with
  Node and browser types. `tsconfig.app.json` leaves those files out, so
  that game code cannot use Node types.
- npm scripts: `dev`, `build` (`tsc -b && vite build`), `lint`, `test`,
  `test:e2e`, `check:limits`, and `verify`. `verify` runs lint, test,
  test:e2e and check:limits in that order, and stops on a failure. The
  build runs inside `test`, through `pretest`.
- `check-limits.sh` exempts only `package-lock.json`,
  `docs/reference/*`, binary files, and pinned `uses:` lines. Its second
  line is a `# what:` comment, so that a search for scripts finds it.
- `check-limits.sh` lists files with
  `git ls-files --cached --others --exclude-standard`. This also checks
  new files before the first commit.
- ESLint blocks `document`, `window`, `localStorage`, `setTimeout`,
  `setInterval` and `requestAnimationFrame` in `src/story/` and
  `src/art/`. It blocks `innerHTML`, `outerHTML` and
  `insertAdjacentHTML` everywhere.
- The development dependencies include `jsdom`.
- `pretest` runs `npm run build`, as in the portfolio. Each CI job has
  `timeout-minutes: 15`.
- `index.html` keeps the `h1` "Job Interview" on every screen.
- `CLAUDE.md` holds the commands, the folder map, the script search
  command (`grep -rn "what:" scripts`), and these rules: the story has no
  browser code, approved characters do not change, and real names stay.
- `README.md` says what the game is, how to run it, and links to the
  original on the `legacy` branch.

**Tests**

- `check-limits.test.ts` makes a temporary Git repository. A file with
  401 lines gives exit code 1 and `LONG`. A line with 81 characters gives
  exit code 1 and `WIDE`, also in a file that Git does not track yet. A
  file at both limits gives exit code 0. A wide
  file in `docs/reference/` gives exit code 0.
- `smoke.spec.ts`: the page title is `Job Interview`, the page has one
  `h1` with that text, and the console has no error.

**Commit:** `Set up the web toolchain and move the C++ game to legacy`

## Task 2: Profile and hiring score

**Files:** `src/story/types.ts`, `src/story/profile.ts`,
`src/story/hiring.ts`, and a `.test.ts` file beside the last two.

**Produces**

```ts
export type Gender = 'male' | 'female' | 'other'
export type Look = 1 | 2 | 3 | 4 | 5 | 6
export interface Profile {
  name: string; gender: Gender; ethnicity: string
  likable: boolean; look: Look
}
export type RoomId = 'crossroads' | 'taxcula' | 'techlead' | 'officer'
  | 'demi' | 'scouts' | 'interview' | 'result'
export type Cue = 'hit' | 'hurt' | 'coins' | 'cookie' | 'jail'
  | 'hired' | 'rejected'
export type Speaker = 'narrator' | 'player' | 'taxcula' | 'techlead'
  | 'officer' | 'demi' | 'scout' | 'manager'
export type PlayerPose = 'kick' | 'hurt' | 'cheer' | 'sad'
export type OtherPose = 'hit' | 'grab' | 'scared' | 'angry' | 'nod'
  | 'shake'
export interface Poses { player?: PlayerPose; other?: OtherPose }
export interface Line {
  speaker: Speaker; text: string; cue?: Cue; poses?: Poses
}
export interface Choice { id: string; label: string }
export interface GameState {
  profile: Profile
  room: RoomId
  next: RoomId | null    // set when a room is over
  money: number
  hasSubstance: boolean
  cookiesWon: boolean
  jailed: boolean
  hired: boolean
  fight: { player: number; techLead: number }
  quiz: { question: number; correct: number; strikes: number }
  cart: { boxes: number; favorites: number }
}
export interface Step { state: GameState; lines: Line[] }
export interface Room {
  title: string
  enter(state: GameState): Step
  choices(state: GameState): Choice[]
  pick(state: GameState, choiceId: string): Step
}

// profile.ts
export interface ProfileInput {
  name: string; gender: string; ethnicity: string
  personality: string; look: string
}
export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>
export function parseProfile(input: ProfileInput):
  { profile: Profile } | { errors: ProfileErrors }
export function isWhite(profile: Profile): boolean
export function hasCoolName(profile: Profile): boolean

// hiring.ts
export interface ScoreRow { label: string; points: number; won: boolean }
export const POINTS_NEEDED = 6
export function scoreRows(state: GameState): ScoreRow[]
export function totalPoints(state: GameState): number
export function achievements(state: GameState): string[]
```

**Decisions**

- Name length counts characters as people see them, with
  `Intl.Segmenter`, so that one emoji is one character. Each text also
  has a limit of 64 code points, because accents can stack.
- `parseProfile` removes control characters, text direction controls
  (U+202A to U+202E, U+2066 to U+2069), U+200B and U+FEFF.
- Form values: gender `male`, `female`, `other`. Personality `likable`,
  `not-likable`. Look `1` to `6`. Any other value is an error.
- `poses` and `cue` are plain data. The screen decides what they mean.
  `hit` is always the other person, and `hurt` is always the player.
- `achievements` returns the lines at 1025 to 1044, with "Money left:
  $N" first. `scoreRows` returns the five rows of the design, in order.

**Tests**

- `parseProfile` trims text. It accepts 12 and 24 characters, and gives
  an error for 0, 13 and 25. Spaces only count as 0.
- It keeps `<b>Al</b>`, `Éric` and `🎉` unchanged. `A` with 100 accents
  is an error. A name with only U+200B is empty.
- `hasCoolName`: `Ann`, `ivy` and `Ian` are true. `Jo`, `zed`, `Éric`,
  `7up` and `🎉` are false.
- `isWhite`: `white`, ` WHITE ` and `White` are true. `Asian` and
  `Whitest` are false.
- `totalPoints`: likable, cookies, Ann, male and white give 8. The same
  player without "likable" gives 5. A player with nothing gives 0.
- `achievements`: with `cookiesWon` false, the cookie line does not show,
  for a jailed player too (bug 9). With $20, the first line is
  `Money left: $20` (bug 6). With the substance, "You found drugs!!!!!"
  shows.

**Commit:** `Add the player profile and the hiring score`

## Task 3: Engine and crossroads

**Files:** `src/story/engine.ts`, `src/story/rooms/crossroads.ts`, and
tests beside them.

**Consumes:** the types of task 2.

**Produces**

```ts
export type Rooms = Record<RoomId, Room>
export interface Engine {
  start(profile: Profile): Step
  title(state: GameState): string
  choices(state: GameState): Choice[]
  pick(state: GameState, choiceId: string): Step
}
export function createEngine(rooms: Rooms): Engine
export function newGame(profile: Profile): GameState
export const crossroads: Room
```

**Decisions**

- With `state.next` set, `choices` returns one choice:
  `{ id: 'continue', label: 'Continue' }`. Picking it sets `room` to
  `next`, sets `next` to null, and returns that room's `enter` step.
- If the choice is not in `choices(state)`, `pick` throws an `Error`.
- The engine never changes the state object that it gets.
- If a pick gives no lines and sets `next`, the engine enters the next
  room at once. The player never sees "Continue" without a text.
- `newGame`: $0, no substance, 3 health each, all counters at 0.
- The crossroads `enter` prints the recap and the exposition (376 to
  397). Its choices are `north`, `east`, `south` and `west`. They set
  `next` to `taxcula`, `techlead`, `officer` and `demi`.

**Tests**

- All tests use a table of small stub rooms, plus the real crossroads.
- Play a stub game to $60 with the substance, and call `start` again. The
  new state has $0 and no substance (bug 5).
- A choice that is not on the list throws (bug 4).
- A frozen state (`Object.freeze`, deep) goes through `pick` without an
  error.
- The recap says `Not Male`, `Minority` and `Not likable` for one
  profile, and `a Male`, `Majority` and `likable` for another.
- Each street enters its stub room with one pick.
- A room with lines and `next` offers only `continue`.

**Commit:** `Add the story engine and the crossroads`
