# Job Interview

A TypeScript browser game, rebuilt from a 2021 C++ text game. The
original is on the `legacy` branch. The plan is in `docs/plans/`.

## Commands

- `npm run dev` starts the dev server. Open `/TextBaseGame/sheet.html` to
  see all 14 sprites. The build leaves that page out.
- `npm run build` checks types and builds.
- `npm run lint` runs ESLint.
- `npm test` builds, then runs Vitest.
- `npm run test:e2e` runs Playwright on port 4174.
- `npm run check:limits` checks file size.
- `npm run verify` runs lint, test, test:e2e and check:limits.

## Folders

- `src/` holds the game code.
  - `src/story/` holds the rooms and the rules. It has no browser code.
  - `src/art/` holds the pixel art as plain data, and `staging.ts`.
  - `src/fx/` holds the shake, particle and wipe math, and the rule
    table for the cues. It has no browser code.
  - `src/audio/` holds the sound effects and the note table. It makes
    them with Web Audio and no files.
  - `src/ui/` holds the browser parts: stage, stage effects, portrait,
    dialogue, choices, title, form, score card, top bar, the Motion and
    Sound buttons, and `app.ts`, which connects them.
  - `src/style.css` and `src/screens.css` hold the look.
  - `src/test/` holds test helpers.
- `e2e/` holds the Playwright tests.
- `scripts/` holds helper scripts and their tests.
- `docs/` holds the plans and the reference files.

## Find a script

Run `grep -rn "what:" scripts` before you do a task by hand.

## Rules

- Every file has at most 400 lines and 80 characters per line.
- The story has no browser code. `src/story/`, `src/art/` and `src/fx/`
  never use `document`, `window`, `localStorage` or a timer.
- Player text goes on the page with `textContent`, never as HTML.
- The approved characters do not change.
- Real names stay.
- Docs, comments and commits use Simple English.
