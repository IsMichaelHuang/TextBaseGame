# Job Interview

Job Interview is a text adventure about one very bad day. You play a
job seeker who walks through a chain of rooms, picks answers, and tries
to get hired. This repository rebuilds the game as a pixel-art game for
the browser. It uses TypeScript and Vite.

You can play the game now. The story is complete, from the title to
the score card. The game has 11 scenes, from the hills to the jail cell.
Each person has poses, and every hit, coin and cookie box has a small
animation and a sound.

The header has two buttons. "Motion" turns the shake, the flash, the
wipe, the coins, the confetti and the typing on or off. It follows your
system setting until you press it. "Sound" turns the sound on or off,
and the game remembers your choice. With Motion off, the poses, the
portraits and the sound still work.

## Run it

You need Node 24 or newer.

```sh
npm install
npm run dev
```

## Check it

```sh
npm run verify
```

This runs the lint, the unit tests, the browser tests and the file
limit check. Every file has at most 400 lines and 80 characters per
line.

## The original

The first version was a C++ game from 2021. It lives on the
[legacy branch](https://github.com/IsMichaelHuang/TextBaseGame/tree/legacy).
