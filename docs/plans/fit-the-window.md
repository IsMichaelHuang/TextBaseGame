# Put the new game on main and make it fit every screen

## Context

Michael asked for two things, in this order:

1. The original C++ game is on a side branch, and the new game is on
   `main`.
2. The player never has to scroll. Everything fits in the window.

Facts today:

- `legacy` on GitHub is at `dbf6183` and holds `main.cpp`. It is the
  same commit as `main`. The original is already safe.
- Pull request 1 brings the whole new game to `main`. It has no
  conflict, and its CI check is green.
- The page scrolls at every size that I measured. The form is 327 pixels
  too high at 1920x1080. The crossroads are 215 pixels too high at
  1280x720 and 403 at 375x667.
- The cause: the stage takes 45% of the window height. The text and
  the buttons below it have fixed sizes and no height limit.

## Acceptance criteria

1. `main` on GitHub has the new game. `legacy` still has `main.cpp`.
2. Given a window from this list, when the player opens any screen, then
   the page has no scroll, down or sideways:
   1920x1080, 1280x720, 1280x600, 1024x768, 768x1024, 390x664, 375x553,
   360x560, 320x568, 844x340, 667x331 and 568x320. The phone sizes are
   what is left when the browser bars show.
3. "Any screen" is: title, title with help, form, form with all 5
   errors, each line and each choice list of each room, and the score
   card. The test player has a name of 12 wide letters.
4. No box inside the page scrolls.
5. On a desktop or tablet window, the game text does not shrink (the
   form with 5 errors can).
   On a phone, the text is never smaller than 13 pixels.
6. A window smaller than the list (for example 400% browser zoom,
   320x256) still lets the player reach everything by scrolling. Nothing
   is cut off.

## Design

A prototype outside of the repository proved this design. Its code is
the starting point for task 2.

1. Wide window (at least 560 wide, and wider than high): two columns.
   The header, the stage and the room bar are on the left. The dialogue
   and the choices, or the form, are on the right. The low-window layout
   of today already does this. It now applies to all wide windows.
2. Tall window (phone or tablet held upright): the stage is on top and
   the text is below, as today. The stage takes 37% of the height on a
   tablet and 26% on a phone. During the form, the stage is hidden.
   The same happens on a low phone window.
3. The root text size grows with the window: 16 pixels at 1280x720,
   24 at 1920x1080. The picture looks the same on a big monitor.
4. The form uses 2 columns. The looks are 3 in a row, or 6 in a row with
   no visible caption in a low window. The caption stays for screen
   readers. The cookie list always has 2 columns.
5. `src/ui/fit.ts` is the safety net, about 20 lines. When the text
   changes or the window changes size, it sets the CSS variable `--fit`
   from 1 down in small steps until the page has no scroll. All sizes in
   `.text` use `em`, so that the boxes shrink with the text. The stage
   and the header never change size.
6. `body { min-height: 100vh }` goes away. On a phone it is higher
   than the visible window, and that alone makes a scroll.

Trade-offs, on phones only: text goes down to 13 to 16 pixels in the
fullest rooms (20 today), and buttons can be lower than 44 pixels. They
are never lower than 24 pixels, the WCAG 2.2 AA limit. This is the price
of "no scroll" on a phone.

Not in this plan: full-screen mode, new art, changed story text.

## Files

- New: `src/ui/fit.ts`, `src/ui/fit.test.ts`, `e2e/fit.spec.ts`,
  `src/layout.css` (all rules that depend on the window size, moved out
  of the other three style files).
- Changed: `src/style.css`, `src/screens.css`, `src/juice.css`,
  `src/main.ts` (import), `src/ui/app.ts` (one call to `keepFit(text)`),
  `scripts/preview.ts` (its picture cuts at the bottom of the dialogue,
  which moves), `docs/preview/game.png`, `CLAUDE.md`, and the layout
  lines in `docs/plans/pixel-rebuild-tasks-screen.md`.
- Reused: `open`, `startForm`, `fillForm`, `choose` in `e2e/play.ts`.

## Tasks

1. Main agent: merge pull request 1 into `main` with
   `gh pr merge 1 --merge`. Make sure that `main` has `package.json` and
   `legacy` has `main.cpp`. This folder is shared with another session,
   so make a worktree from `origin/main` with the new branch
   `fix/fit-the-window`.
2. Sonnet agent, tests first:
   a. `e2e/fit.spec.ts` for criteria 2 to 5, one test for each size. Run
      it, and see it fail at each size.
   b. `src/ui/fit.test.ts`: it keeps 1 when the page fits, shrinks until
      it fits, stops at the minimum, grows back when there is room, and
      runs again on `resize`.
   c. The code, until all tests pass. The old tests stay as they are.
3. Sonnet agent: `scripts/preview.ts`, the new README picture, the docs.
4. Main agent: read the whole diff, run `npm run verify`, look at
   pictures of all screens at 5 sizes, and answer the four questions.
5. Main agent: push the branch, open pull request "The game fits every
   window with no scroll", and merge it when CI is green.
6. Main agent: switch this folder to `main`, if it has no open changes.

## Tests

`npm run verify` runs lint, unit tests, browser tests and the file
limits. `e2e/layout.spec.ts` still proves criterion 6 at 320x256, and
`e2e/access.spec.ts` proves that axe finds no WCAG problem.

## Risks and rollback

- A merge to `main` starts the deploy workflow. GitHub Pages is off for
  this repository today, so the last job fails and nothing goes live.
  The owner turns it on once: Settings, Pages, Source "GitHub Actions".
- `fit.ts` runs for each typed letter. `e2e/speed.spec.ts` must stay
  green.
- Safari is not tested by the suite.
- Rollback: revert the merge commit of the pull request.

## What I need from Michael

Approval of this plan is also the approval to merge pull request 1, and
to push, open and merge the second pull request.

## Added after the approval

Michael approved the text above. Two Sonnet reviewers found no blocker.
These points come from their reviews and were not in the approved text.

- If even the smallest text does not fit, `--fit` goes back to 1 and does
  not stay at the minimum. A window that must scroll then has text that
  is easy to read.
- `fit.ts` skips the two spans that type letter by letter, because the
  full line already has its space. The live region changes once for each
  line, and that starts a new fit. It also runs on `loadingdone` of
  `document.fonts`.
- The viewport tag in `index.html` gets
  `interactive-widget=resizes-visual`, so that the keyboard of an Android
  phone does not shrink the form.
- CSS alone makes the left column fit, also with the hearts of the
  TechLead fight. The browser tests prove it.
- The browser tests also check that each button and option is at least
  24 pixels high, that no inner box scrolls, and that axe finds no
  problem at 320x568. At 320x256 the last choice can be reached.
- The README picture becomes the whole window at 1200x675.
- The browser tests showed that 40% is too much on a tablet: the text had
  to shrink in the fullest rooms. The stage takes 37%. The three lines
  that the dialogue box keeps free are not kept when choices show.
- The left column has a height limit in its own rule: the stage is at
  most the window height minus 13rem (11.5rem in a low window). That room
  holds the header, the gaps and the fullest bar.
- A sweep over 900 window sizes showed gaps between the 12 sizes. The
  "small window" limits are now 699 pixels wide and 560 pixels high. Two
  columns need 700 pixels, or a low window. The form has no stage in any
  one-column window.
- In a wide window the game text starts at the top of the header, so
  that the dialogue box stays put from line to line. A margin above both
  columns (`--top`) uses a part of the free height.
