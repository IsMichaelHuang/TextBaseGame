# Job Interview

A TypeScript browser game, rebuilt from a 2021 C++ text game. The
original is on the `legacy` branch. The plan is in `docs/plans/`.

## Commands

- `npm run dev` starts the dev server. Open `/TextBaseGame/sheet.html` to
  see the 14 characters, all poses, all scenes and one stage. The build
  leaves that page out.
- `npm run build` checks types and builds.
- `npm run lint` runs ESLint.
- `npm test` builds, then runs Vitest.
- `npm run test:e2e` runs Playwright on port 4174.
- `npm run check:limits` checks file size.
- `npm run verify` runs lint, test, test:e2e and check:limits.
- `node scripts/preview.ts [url]` needs a running server. Its default
  is `http://localhost:5199/TextBaseGame/`. It plays to Count Taxcula
  and takes `docs/preview/game.png` when his first line is complete. It
  also saves `public/og.png` and `public/favicon.png`.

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
  - `src/style.css`, `src/screens.css` and `src/juice.css` hold the look.
  - `src/layout.css` holds the rules that depend on the window size.
    `src/ui/fit.ts` is the fit part. It shrinks the text until the page
    has no scroll.
  - `src/test/` holds test helpers.
- `e2e/` holds the Playwright tests.
- `public/` holds the link picture and the icon.
- `scripts/` holds helper scripts and their tests. `dist.test.ts` checks
  the built site.
- `docs/` holds the plans and the reference files.

## Deployment

`.github/workflows/deploy.yml` runs CI, builds `dist/` in one job, and
publishes it in a second job to GitHub Pages at
`https://ismichaelhuang.github.io/TextBaseGame/`. Only the second job
may write to Pages. It runs on a push to `main` and on a manual start.
The owner sets Pages to the source "GitHub Actions" once in the
repository settings. The build sets the base path `/TextBaseGame/` and
adds a Content-Security-Policy tag. Run `node scripts/preview.ts` again
after a visual change.

## Find a script

Run `grep -rn "what:" scripts` before you do a task by hand.

## Rules

- Every file has at most 400 lines and 80 characters per line.
- The story has no browser code. `src/story/`, `src/art/` and `src/fx/`
  never use `document`, `window`, `localStorage` or a timer.
- Every screen fits the window with no scroll. `e2e/fit.spec.ts` proves
  it. Sizes inside `.text` use `em`, so that they shrink with the text.
- Player text goes on the page with `textContent`, never as HTML.
- The approved characters do not change. The 31 approved poses have
  fingerprints in `src/art/sprites/approved.test.ts`. A changed pose
  needs a new approval by Michael.
- Real names stay.
- Docs, comments and commits use Simple English.
