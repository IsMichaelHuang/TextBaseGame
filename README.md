# Job Interview

![The game: Count Taxcula says "I vant to suck your blood." on a
Hollywood street, with his portrait in the dialogue box](docs/preview/game.png)

Job Interview is a 16-bit satire about a very unfair job interview. You
cross Hollywood, meet Count Taxcula and the Girl Scouts, and find out if
you get the job.

**[Play it here](https://ismichaelhuang.github.io/TextBaseGame/)**

## How to play

Press Play, make a character, and pick an answer in each room. The game
never says what is fair. Six points get you the job.

- Mouse or touch: press the buttons.
- Keyboard: press the number keys 1 to 9 to pick one of the first nine
  choices. The arrow keys reach every choice, so use them when a list
  has more than nine. Press Enter to read the next line.

The top bar has two buttons:

- Motion turns the shake, the flash, the wipe, the coins, the confetti
  and the typing on or off. It follows your system setting until you
  press it.
- Sound turns the sound on or off. The game remembers your choice.

## The 2021 version

Michael wrote the first version in C++ as a college freshman. This
version has the same story, jokes and endings. It fixes the bugs of the
original, such as a crash in the Girl Scouts room and money that carried
over to the next game. It also adds pixel art, animation and sound. The
[design](docs/plans/pixel-rebuild-design.md) lists every change.

The original code is on the
[legacy branch](https://github.com/IsMichaelHuang/TextBaseGame/tree/legacy).

## Run it

You need Node 24 or newer.

```sh
npm install
npm run dev
```

Open the address that the command prints. To check everything, run:

```sh
npm run verify
```

This runs the lint, the unit tests, the browser tests and the file
limit check. Every file has at most 400 lines and 80 characters per
line.

## Folders

- `src/story/` holds the rooms and the rules, with no browser code.
- `src/art/` holds the pixel art as data.
- `src/ui/`, `src/fx/` and `src/audio/` hold the screen, the effects
  and the sound.
- `e2e/` holds the browser tests.
- `public/` holds the link picture and the icon.
- `scripts/` holds helper scripts, such as `preview.ts`, which makes
  the pictures of the game.
- `docs/` holds the plans and the reference files.

## Fonts

The game uses the font Jersey 15, with the license SIL Open Font
License 1.1. The game serves the font itself and sends no request to
another site.
