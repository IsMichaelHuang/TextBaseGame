# Job Interview: pixel-art rebuild design

## Context

Job Interview is the text game that Michael wrote in C++ as a college
freshman. It is one 1,079-line file, `main.cpp`. Michael asked to
"juice this project up" with pixel art and coding standards, "the whole
9 yards".

The result is the same game in TypeScript, playable from a browser
link, with pixel art, animation, sound, tests and clean structure.

This document is the design, and Michael approved it. The build plan is
in [pixel-rebuild.md](pixel-rebuild.md).

## What Michael decided

- The original code stays on a branch named `legacy`.
- The real names stay: Demi Lovato, Patrick Shyu (TechLead), McDonald.
- The rebuild uses TypeScript with pixel art on an HTML canvas, with no
  game engine.
- The art is in the 16-bit style of early-1990s consoles. Michael saw a
  flatter mockup and a 32-bit mockup first, and rejected the 32-bit one.
- Each character needs Michael's explicit approval. He approved all 14
  on 2026-12-03, from the 16-bit character sheet.

## Gate: character approval

A change to an approved character needs a new approval from Michael. The
approval covers the standing poses. Michael also approved all 31 hit and
reaction poses on 2026-12-03, from the pose sheet. A change to a pose
needs a new approval too.

| Character | Where | Status |
|---|---|---|
| Look 1 to Look 6 | Player | approved |
| Count Taxcula | North | approved |
| TechLead | East | approved |
| The officer | South | approved |
| Demi Lovato | Downtown | approved |
| Scout leader, Scout, Sarah | Girl Scouts | approved |
| The manager | Interview | approved |

## Goals

1. Each room, joke, choice and ending of the original is in the game.
2. Every screen has pixel art, and every important action has a visible
   and audible reaction.
3. The story rules are separate from the drawing code, and tests play
   every route.
4. The game works with a mouse, a keyboard only, a screen reader, and on
   a phone.
5. The code meets Michael's standards: 400 lines per file, 80 characters
   per line, strict types, lint, tests first, and current docs.

## Non-goals

No new rooms, no new fights, no save files, no accounts, no server, no
music track and no level editor. Sound effects are in scope.

## Anti-goals

- The humor becomes polite or generic.
- The hiring score becomes fair. The unfair score is the joke.
- The text becomes hard to read because of the pixel style.

## Approaches

- TypeScript and canvas (picked). It is small and easy to test. We write
  sprites and effects ourselves.
- TypeScript and Phaser. Effects are ready to use, but the engine is
  large for a game of menus.
- C++ and raylib. It is the language of the original, but it is hard to
  share, and this Mac needs an older SDK.

Michael picked the first one, because it plays from a link and matches
the tools of the portfolio site.

## The game flow

```text
Title -> How to play (optional) -> Create your character
      -> Crossroads: pick one street
           North: Count Taxcula     -> $0, $40 or $60
           East:  TechLead fight    -> the substance, or nothing
           South: The officer       -> pass, or jail (you lose)
           West:  no detour
      -> Demi Lovato -> Girl Scouts -> McDonald interview
      -> Result and score card -> Play again
```

Each run visits one street, as in the original. Jail skips the other
rooms and goes to the result. "Play again" goes to character creation,
with the previous answers filled in.
The Quit option goes away, because the player can close the tab.

### Character creation

| Field | Input | Points |
|---|---|---|
| First name | 1 to 12 characters after trim | 1 for A to I |
| Gender | Male, Female, Other | 1 for Male |
| Ethnicity | 1 to 24 characters after trim | 1 for "white" |
| Personality | Likable, Not likable | 3 for Likable |
| Look | One of 6 ready-made sprites | None |

The name rule looks at the first letter. Both text rules ignore the
letter case.

The look is a new field. The game never guesses a sprite from the typed
ethnicity or gender.

### Rules that stay the same

Hiring score, with 6 points needed to get the job:

| Reason | Points |
|---|---|
| Likable | 3 |
| Bought the right cookies | 2 |
| Name starts with A to I | 1 |
| Male | 1 |
| White | 1 |

- A player who is not likable can never get the job. The maximum is 5.
- Count Taxcula: the Tweet gives $60, the kick gives $40, and the
  philosophy talk gives $0. If the player is not male or
  not white, the Tweet shows.
- TechLead fight: both sides start with 3 health. The attacks do 1, 2
  and 0 damage. If he still stands after the attack, he does 1 damage.
  A win gives the substance.
- Officer: a white player walks past. Any other player takes the quiz.
  The correct answers are 1 or 4, then 3, 2, 1 and 2. Three correct
  answers pass.
- Demi Lovato: "Yes" and "No" print a line and show the same choices
  again. The substance, the threat and running away each end the room.
  If the player has the substance, that option shows. If the player is
  not white, the threat shows.
- Girl Scouts: each box costs $5. Success is 8 boxes in total from the
  first two cookies on the list. If the money runs out first, the player
  runs through the scouts and gets no cookie points. A player with $0
  skips the shop and runs at once.

### Jokes and branches that must survive

- The recap before the crossroads: "a Male" or "Not Male", "Majority" or
  "Minority", "likable" or "Not likable".
- The officer says "good sir" to a white man and "good ma'am" to every
  other white player.
- The scouts' lie. All 11 cookies keep their order, and the game says
  that the list runs from least to most favorite. The screen never marks
  the first two. The "I lied" line shows
  only after a failure in the shop.
- The manager's two openings, one for each cookie result.
- Both name reactions: "funny name" and "I like that name".
- The officer's lines: "Bye", "GG, NO RE" and "you are alright I guess".
- The endings: "Winner. Winner. Chicken Dinner!" and "You Lose".
- The credit on the title screen: Michael Huang, July 29, 2021.

### Jokes that came from wrong input

The original had jokes for invalid input. Buttons make invalid input
impossible, so these jokes become choices:

- The fight gets "(Stand there, confused)". It costs 1 health and then
  the player picks again.
- Each quiz question gets "(Say something that is not an option)". The
  fourth time on one question, the officer sends the player to jail.

The plain "try again" messages go away. So does the step where the
player types "Continue". A button replaces it.

### Bugs that get fixed

1. The Girl Scouts room crashes on this Mac. A test run ended with a
   memory fault. The new room works.
2. $40 buys 8 correct boxes and still fails. Now 8 correct boxes always
   succeed.
3. Quiz answer 5 overwrites answer 4 and never counts. Now all five
   answers count.
4. If you type a hidden option, it works. Now nobody can pick it.
5. Money and the substance carry over to the next game. Now each game
   starts empty.
6. The result shows the money from before the cookies. Now it shows the
   money that is left.
7. The fight continues at 0 health after wrong input. Now it ends.
8. Letters in the main menu, the fight or the cookie list loop forever.
   Buttons make that impossible.
9. After jail, the cookie achievement can show by accident. Now it shows
   only after a cookie success.
10. The South room title says "West". Now it says "South".
11. A name with J gets praise but no point. A lowercase name gets "funny
    name" but can earn the point. Now both use the same rule.

### Text

The words come from `main.cpp` on the `legacy` branch. We correct
spelling and grammar, for example "Lavato" to "Lovato" and "processed"
to "proceeded". We do not rewrite jokes. The disclaimer stays on the
title screen.

## Look

- The scene canvas is 320 by 180 pixels. It scales up with sharp edges.
- The style is 16-bit: flat shadows in three tones per material, a dark
  outline, and no smooth gradients. The sky uses color bands with a
  dotted edge.
- Each person has at most 15 colors, the limit of that console era.
- The mood is Hollywood at sunset: a low sun, lit clouds, neon signs,
  striped awnings, palm trees and the Walk of Fame.
- Frames are 76 pixels high and 48 to 60 wide. Adults fill the frame,
  and the Girl Scouts are about three quarters as tall.
- Sprites: 6 player looks, Count Taxcula, TechLead, the officer, Demi
  Lovato, the scout leader, a second scout, Sarah, and the manager.
- Each person has one standing sprite. While a person stands, the upper
  body moves by one pixel to show a breath. A person with a pose holds
  still. Poses exist where the story needs one. A portrait shows in the
  dialogue box.
- Scenes: title, crossroads, tax alley, trash alley, police street,
  downtown, cookie table, restaurant, hired, rejected, and jail.
- A sprite is a short list of shapes with a material, such as "arm, navy
  suit", plus single pixels for the face. A small renderer turns it into
  pixels once. Scenes also paint once and stay in memory.
- This keeps the art as readable code, with no image files.
- The approved character sheet is the reference for every person, and
  its street is the quality bar for every scene. Its code goes into
  `docs/` as a reference. The game code is written fresh, with tests.
- The restaurant sign is plain text. We do not copy the company logo.

Dialogue and choices are normal HTML under the canvas, in a pixel font.
This makes text sharp, and gives keyboard, phone and screen reader
support without extra code.

```text
+------------------------------------------+
|  HOLLYWOOD, NORTH               $0  [🔊] |
|     [you]                 [Taxcula]      |
|  ~~~~~~~~~~~~~ sidewalk ~~~~~~~~~~~~~~~  |
+------------------------------------------+
| COUNT TAXCULA                            |
| I vant to suck your blood.               |
|  > 1 Kick him and rob him                |
|    2 Discuss the meaning of life         |
+------------------------------------------+
```

## Juice

- Dialogue: letters type out with a short blip, with one pitch per
  speaker. A click or key shows the full line.
- Room change: a blocky wipe.
- Kick or fight hit: screen shake, a white flash on the target, and a hit
  sound.
- Health: heart icons that break.
- Money in or out: coins fly to the counter, and the counter ticks.
- Cookie purchase: the box drops onto a pile.
- Jail: bars slam down with a shake.
- Hired: confetti and a short fanfare.
- Rejected: the scene turns gray with a sad slide sound.
- Score card: points appear one at a time, like a receipt.

The score card shows the points table above with the original
achievement lines, such as "Sad. But men tend to be hired more". It
makes the unfair score visible, which is the punch line.

After jail, the card shows the achievement lines but no hiring points,
because the interview never happened.

If the system asks for reduced motion, the game does no shake, flash,
wipe, confetti or typing effect. Sound comes from the browser's Web
Audio feature, with no audio files. It starts after the first click. A
mute button is always visible, and the browser remembers the setting. A
"Motion" button turns the same effects off inside the game.

## Structure

```text
src/
  story/     rules only, no browser code
    types.ts      state, scene, choice and cue types
    engine.ts     start a game, pick a choice, get the next state
    hiring.ts     the score
    rooms/        one file per room: text, choices, effects
  art/       materials, shape renderer, sprites, scenes
  fx/        shake, particles, wipe
  audio/     sound effects
  ui/        dialogue box, choices, character form, score card
  main.ts    connects the parts
e2e/         browser tests
scripts/     check-limits.sh, preview.ts, dist.test.ts
```

A room is data: its art, its lines, and the choices that the current
state allows. The engine takes a state and a choice, and returns a new
state plus cues such as `hit`, `coins` or `jail`. The screen reads the
state and plays the cues. The story never calls the screen.

Player text (name and ethnicity) goes on the page as text only, never as
HTML. It never leaves the browser.

## Standards and tools

These copy `~/projects/personal/portfolio`: Vite, strict TypeScript,
ESLint with typescript-eslint, Vitest, Playwright with axe (an
accessibility checker), and `scripts/check-limits.sh`. There is no
React, because the screen has only a few parts. The one runtime
dependency is a self-hosted pixel font from Fontsource.

The repository also gets a README with a screenshot, a `CLAUDE.md`, a
`.gitignore`, and one `npm run verify` command for all checks. The
`.DS_Store` file and `main.cpp` leave `main`. `main.cpp` stays on
`legacy`, and the README links to it. The `legacy` branch goes to GitHub
before any change to `main`, so that the link works and the original has
a second copy.

Hosting copies the portfolio's GitHub Pages workflows, with the base
path `/TextBaseGame/`. The repository name does not change. Nothing is
pushed or published before Michael says yes.

## Verification

- Unit tests cover every rule and every item in the bug list.
- One test plays every mix of character and street, and compares each
  result with the score table.
- A test renders every sprite and makes sure that it is not empty, does
  not touch the sides of its frame, and has at most 15 colors.
- A browser test makes sure that each scene is ready in under 500 ms.
- Browser tests play one win, one rejection and one jail run. They also
  cover keyboard only, a 375-pixel phone, reduced motion and mute.
- axe finds no WCAG 2.2 AA problem on any screen type.
- The main agent plays the finished game and looks at each scene.

## Calls that I made for Michael

1. The player picks a look that has no effect on the rules.
2. The jokes about wrong input become real choices.
3. Spelling and grammar get corrected, and jokes do not change.
4. Text is HTML under the canvas, not pixels on the canvas.
5. Sound effects are in, and music is out.
6. The score card shows the hiring points at the end.
7. The game is ready for GitHub Pages. Michael picks the date of the
   launch.
8. After jail, the score card has no hiring points.
9. The art is code that renders shaded shapes, not image files.

## Left to the builder

Exact colors, sprite details, sound pitches, effect timing, and module
names below `src/`. The builder also picks an easy-to-read font.
