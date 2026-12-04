# Job Interview Pixel Rebuild: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to implement this plan task by
> task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the C++ text game Job Interview as a tested browser
game with 16-bit pixel art, animation and sound.

**Architecture:** The story is pure TypeScript: a state and a choice go
in, and a new state and lines come out. The art is also pure: shape lists
go in, and pixel grids come out. A thin browser layer draws the scene on
a canvas and shows text and choices as HTML.

**Tech stack:** TypeScript 6, Vite 8, Vitest 5, Playwright with axe,
ESLint 10, Node 24. The one runtime dependency is
`@fontsource/jersey-15` 5.3.0 (the pixel font).

**Spec:** [pixel-rebuild-design.md](pixel-rebuild-design.md). Read it
with this plan.

**Tasks:**

- [Foundation tasks, 1 to 3](pixel-rebuild-tasks-foundation.md)
- [Room tasks, 4 to 7](pixel-rebuild-tasks-rooms.md)
- [Screen tasks, 8 to 13](pixel-rebuild-tasks-screen.md)
- [Polish tasks, 14 to 20](pixel-rebuild-tasks-polish.md)

## Global constraints

These apply to every task.

- Max 400 lines per file and 80 characters per line. Exempt:
  `package-lock.json` and `docs/reference/*`.
- Write the failing test first, and see it fail for the expected reason.
- `src/story/` and the pure files in `src/art/` never use `document`,
  `window`, `canvas` or a timer.
- Player text goes on the page with `textContent` only, never as HTML.
- The game sends no request to another site. After the page loads, it
  can only load its own font files.
- Canvas: 320 by 180. Sprite frames: 76 high, 48 to 60 wide, and at most
  15 colors.
- The 14 approved characters do not change. A test compares them pixel
  by pixel with `docs/reference/character-sheet.html`.
- The game text comes from `git show legacy:main.cpp`. Correct spelling,
  grammar and punctuation only. Keep every joke, and write "Lovato".
- Real names stay. The restaurant has no copy of the company logo.
- Docs, comments and commits use Simple English.
- Commits end with the `Co-Authored-By` line from the session.
- Nobody pushes, opens a PR, or turns on GitHub Pages before Michael says
  yes.

## File map

```text
src/story/types.ts        all story types (task 2)
src/story/profile.ts      checks the character form (task 2)
src/story/hiring.ts       score and achievements (task 2)
src/story/engine.ts       start, choices, pick (task 3)
src/story/rooms/*.ts      one file per room (tasks 3 to 7)
src/story/rooms/index.ts  the ROOMS table (task 7)
src/art/materials.ts      color ramps (task 8)
src/art/render.ts         shapes to pixels (task 8)
src/ui/bitmap.ts          pixels to a canvas (task 8)
src/art/sprites/*.ts      14 characters and poses (tasks 9, 16)
src/art/scenes/sky.ts, street.ts, glyphs.ts   shared parts (task 10)
src/art/scenes/*.ts       11 scenes (tasks 10, 14, 15)
src/art/staging.ts        scene and actors per state (task 10)
src/ui/motion.ts          system setting and button (task 10)
src/ui/stage.ts           canvas loop (task 10)
src/ui/dialogue.ts        typed lines (task 11)
src/ui/choices.ts         choice buttons (task 11)
src/ui/title.ts           title and how to play (task 12)
src/ui/form.ts            character form (task 12)
src/ui/scorecard.ts       receipt (task 12)
src/ui/hud.ts             room title, money, hearts (task 13)
src/ui/app.ts             connects story and screen (task 13)
src/fx/*.ts               shake, particles, wipe, rules (task 17)
src/audio/*.ts            Web Audio effects (task 18)
src/ui/mute.ts            the Sound button (task 18)
sheet.html                shows all sprites, development only (task 9)
```

## PR breakdown

Each PR stacks on the one before it, and each one passes
`npm run verify`.

| PR | Branch | Tasks |
|---|---|---|
| 1 | `docs/pixel-rebuild-plan` | Design, plan, character sheet |
| 2 | `chore/web-toolchain` | 1 |
| 3 | `feature/story-engine` | 2, 3 |
| 4 | `feature/story-rooms` | 4, 5, 6, 7 |
| 5 | `feature/pixel-cast` | 8, 9 |
| 6 | `feature/playable-game` | 10, 11, 12, 13 |
| 7 | `feature/pixel-scenes` | 14, 15 |
| 8 | `feature/game-juice` | 16, 17, 18, 19 |
| 9 | `chore/pages-deploy` | 20 |

PRs 4 to 8 can pass 400 changed lines, because game text and art are
data. Each description says so.

Tasks 4, 5 and 6 can run in parallel, and so can 11 and 12, and 17 and
18. They share no files. All other tasks run in order.

## Gate: poses

Task 16 stops the work of task 19. Michael looks at the pose sheet and
approves each pose before the game uses it.

## Review focus

The design does not name these cases, but players will meet them. The
task in brackets owns the test.

1. A player double-clicks a choice, holds Enter, or taps "Next" twice
   just before the choices appear. One action picks at most one choice,
   and no room is skipped. [11, 13]
2. The name is `<b>Al</b>`, an emoji, or accented. The page shows it as
   typed, and nothing breaks. [2, 12]
3. The browser blocks `localStorage` or has no Web Audio. The game plays
   without sound or memory, and shows no error. [18]
4. The player leaves the tab during an animation and returns. Coins and
   text finish normally, with no jump. [11, 17]
5. A phone is 320 pixels wide, or on its side. Every choice, also cookie
   11, can be reached with no sideways scroll. [13]

## Test plan

| Acceptance criterion | Proof |
|---|---|
| Every rule of the design | Unit tests in tasks 2 to 7 |
| Every item in the bug list | Named tests in tasks 2 to 7 |
| Every route ends, with the correct result | Full walk in task 7 |
| Characters match the approval | Pixel comparison in task 9 |
| Scenes fill the canvas | Coverage test in tasks 10, 14, 15 |
| Win, rejection and jail runs | Browser tests in task 13 |
| Keyboard, phone, axe | Browser tests in task 13 |
| Reduced motion and mute | Tests in tasks 17, 18, 19 |
| Each scene is ready in under 500 ms | Browser test in task 15 |

## Risks

- The art takes the most time. The game is playable after PR 6 with one
  street scene, so later art cannot block the rest.
- The repository is public. A push to `main` publishes the code, and
  GitHub Pages publishes the game. Michael decides on both.
- `main.cpp` leaves `main` in PR 2. Push `legacy` first, and make sure
  that `git ls-remote origin legacy` prints `dbf6183`.

## Rollback

Each PR is one merge commit, so `git revert -m 1 <commit>` undoes it. The
original game stays on `legacy`. To take the game offline, turn off
GitHub Pages in the repository settings.

## Review log

Four Sonnet reviewers read the plan on 2026-12-03: story rules, tests,
structure, and player experience with security. They found no blocker.
The expected values in the tests are all correct.

Changes after the review:

- The engine, the poses, the top bar and the stage got the interfaces
  that task 19 needs. Task 19 was not possible before.
- New choices ignore input for 300 ms, and the focus has a place on every
  screen.
- Choices stay visible on a sideways phone.
- The stage no longer draws 60 times per second without a reason.
- A "Motion" button joins the sound button. WCAG asks for a way to stop
  endless motion, and it also gives instant text.
- "Play again" keeps the previous answers in the form.
- The limits check includes files that Git does not track yet.
- The story test no longer uses the code that it checks.
- Each bug in the design has its own failing test.
- Tasks 14 and 15 run in order, because they share a file.

Rejected findings:

- A separate "text speed" setting and a "skip room" button. Faster
  typing, joined lines and the "Motion" button solve the same problem.
- Automatic dependency updates. Nobody asked for them.
- A check for forced colors. The game uses normal buttons, which the
  browser already adapts.
- "I lied" for a player with $0. That player never hears the lie, so the
  line has no joke.

## The four questions

Two Sonnet reviewers read the finished code on 2026-12-03, one for
correctness and one for security, access and speed. They found no
critical problem. One fix round closed their findings.

### What regressions does this introduce?

None found in the game. A reviewer compared each room with the C++ code:
the points, the quiz, the fight, the cookies, the endings and the jokes.
The differences are those that the design lists. A test plays every route
for 24 players.

One risk is outside of the code. The README links to `legacy`, so that
branch goes to GitHub before `main`.

### What security flaws does this introduce?

None found. Player text goes on the page as text only, and a run with
script tags and control characters changed nothing. The page has a
Content-Security-Policy and sends no request to another site.
`npm audit` reports no known problem. All actions are pinned.

Action taken: the job that builds the game no longer holds the right to
publish it.

### How could we do this more efficiently?

No change that a player notices. The page sends about 57 kB. On a
processor that is four times slower, each scene is ready in 32 ms or
less. With no effect on the screen, the stage draws twice per second. In a
hidden tab, it does not draw.

### What additional test cases do we need before shipping to prod?

We added these tests:

- A fingerprint for each of the 31 approved poses
- The sound after a first tap
- A repeated line for screen readers
- The page without JavaScript

Not covered by a test: real Safari, a real iPhone, Firefox, and a real
screen reader. Michael tries the game once on a phone before the launch.
