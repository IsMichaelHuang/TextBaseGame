# Room tasks (4 to 7)

Part of [pixel-rebuild.md](pixel-rebuild.md). Its global constraints
apply to each task, and so do the five steps at the top of the
[foundation tasks](pixel-rebuild-tasks-foundation.md). The types come from
there too. Line numbers point to `git show legacy:main.cpp`.

- Join the short lines of the original into texts of up to 240
  characters, so that the player presses "Next" less often.
- Put each test beside its room file.

## Task 4: Count Taxcula and TechLead

**Files:** `src/story/rooms/taxcula.ts`, `src/story/rooms/techlead.ts`,
and tests beside them.

**Consumes:** `Room`, `GameState`, `isWhite`, `newGame`.
**Produces:** `taxcula: Room`, `techlead: Room`.

**Decisions**

- Taxcula (433 to 542): choices `tweet`, `kick`, `talk`. The kick line
  has the cue `hit`. The money lines have the cue `coins`.
- TechLead (545 to 617): choices `algopro` (1), `crypto` (2), `ape` (0)
  and `confused`. A landed attack has the cue `hit`, and lost player
  health has `hurt`. Labels keep the damage numbers of the original.
- `confused` costs 1 health, and TechLead does not attack again.
- Titles: "North: Tax Collector" and "East: Two Homeless Men".
- Poses: the kick line has `{ player: 'kick', other: 'hit' }`. A landed
  attack has `{ other: 'hit' }`, and lost health `{ player: 'hurt' }`.
- Both rooms end with `next: 'demi'`.

**Tests**

- The tweet is there for a white woman and an Asian man, and not for a
  white man. It gives $60, the kick $40, and the talk $0.
- For a white man, picking `tweet` throws (bug 4).
- Each cue sits on the line of its event: the kick, the money, a landed
  attack, and lost health.
- `crypto` then `crypto` wins with 2 player health and the substance.
- `ape` three times loses, with no substance.
- `confused` three times ends the fight at 0 health (bug 7).
- `algopro` three times: he attacks after the first two, so the player
  wins with 1 health.

**Commit:** `Add the Count Taxcula and TechLead rooms`

## Task 5: The officer

**Files:** `src/story/rooms/officer.ts`, `src/story/rooms/quiz.ts`
(questions as data), and `officer.test.ts`.

**Produces**

```ts
export const officer: Room
export interface Question {
  intro: string
  text: string
  answers: string[]
  correct: number[]   // numbered from 1
}
export const QUIZ: Question[]
```

**Decisions**

- Text is at 620 to 807. The title is "South: The Busy Streets of
  Hollywood" (bug 10).
- Choice ids are `1` to `4` and `nonsense`.
- `nonsense` adds a strike and keeps the question. Strike 4 on one
  question is jail, with the "funny guy" line and then "Bye". Strikes go
  back to 0 at each new question.
- Jail sets `jailed` and `next: 'result'`, and its last line has the cue
  `jail`. A pass sets `next: 'demi'`.

**Tests**

- The title starts with "South" (bug 10).
- The jail line has the cue `jail` and the poses
  `{ player: 'sad', other: 'angry' }`.
- A white man hears "good sir". A white woman and a white player with
  gender Other hear "good ma'am". None of them gets a quiz.
- Answers 1, 3, 2, 1, 2 give 5 correct. Answer 4 on question 1 counts.
- Wrong on 1 and 2, and correct on 3, 4 and 5, passes. This fails if
  answer 5 does not count (bug 3).
- Two correct answers give jail and "GG, NO RE".
- Three strikes on question 1 and three on question 2 do not give jail.
  Four on one question do.

**Commit:** `Add the officer and his quiz`

## Task 6: Demi Lovato and the Girl Scouts

**Files:** `src/story/rooms/demi.ts`, `src/story/rooms/scouts.ts`, and
tests beside them.

**Produces:** `demi: Room`, `scouts: Room`, `COOKIES: string[]`.

**Decisions**

- Demi (809 to 871): choices `substance`, `threat`, `yes`, `no`, `run`.
  The first two and `run` end the room with `next: 'scouts'`.
- No room clears `hasSubstance`, because the result shows "You found
  drugs!!!!!" later.
- Titles: "Downtown Hollywood: Demi Lovato" and "Further West: Girl
  Scouts". Poses: `grab` for the substance, and `scared` for the threat.
- Scouts (873 to 955): choice ids are `cookie-1` to `cookie-11`, in the
  original order. Each one costs $5, adds a box, and has the cue
  `cookie`. Only 1 and 2 add to `favorites`.
- The debug prints at 934 and 936 go away.
- With $0, `enter` prints the desperate run and ends the room. This
  player never saw the list, so the "I lied" line does not show.
- The line for a purchase is short, because the player reads it 8 times.
- Success at 8 favorites sets `cookiesWon`. The room checks success
  before it checks the money.
- The room ends with `next: 'interview'`.

**Tests**

- Without the substance, picking `substance` throws. For a white player,
  picking `threat` throws (bug 4). `yes` and `no` keep the same state.
- `substance`, `threat` and `run` each set `next` to `scouts`.
- `COOKIES` has 11 names, from `Samoas` to `Caramel Chocolate Chip`.
- $40 and 8 favorites: `cookiesWon`, $0 left (bug 2).
- $60, 4 other boxes and 8 favorites: `cookiesWon`, $0 left.
- $60 and 8 favorites at once: $20 left (bug 6).
- $40, 1 other box and 7 favorites: not won, and the "I lied" line shows.
- The "I lied" line does not show after a success.
- No label contains "favorite" or "popular". The line before the list
  says that it runs from least to most favorite.
- Each purchase has the cookie name and the cue `cookie`, also for cookie
  11 with the last $5.
- $0: no shop, the run line shows, `next` is `interview` (bug 1), and
  the "I lied" line does not show.

**Commit:** `Add the Demi Lovato and Girl Scouts rooms`

## Task 7: Interview, result and the full walk

**Files:** `src/story/rooms/interview.ts`, `src/story/rooms/result.ts`,
`src/story/rooms/index.ts`, tests beside the first two, and
`src/story/walk.test.ts`.

**Consumes:** every room, `createEngine`, `totalPoints`,
`POINTS_NEEDED`.
**Produces:** `interview: Room`, `result: Room`, `ROOMS: Rooms`.

**Decisions**

- Interview (957 to 1019): `enter` prints the opening for the cookie
  result, then the name reaction, then the decision. It sets `hired` and
  `next: 'result'`. The decision line has the cue `hired` or `rejected`.
- Result: `enter` prints "Congratulations. Winner. Winner. Chicken
  Dinner!" or "You Lose". It has no choices. The score card owns "Play
  again".
- Titles: "Final Destination" and "The Result". Poses: `nod` with
  `cheer` for a hire, and `shake` with `sad` for a rejection.

**Tests**

- `Jo` and `jo` hear "funny name", and `Ann` and `ann` hear "I like that
  name" (bug 11).
- For each letter A to Z, the praise and the point of the name row agree
  (bug 11).
- Without the cookies, the manager has the opening at 972. With the
  cookies, the manager has the opening at 976.
- A player with 6 points is hired, and a player with 5 is not.
- `walk.test.ts` starts one game for each mix of name (`Ann`, `Zed`),
  gender, ethnicity (`white`, `Asian`) and personality: 24 games. It
  visits every state that a choice can reach, and skips states that it
  saw before (key: `JSON.stringify(state)`). It records each move, and a
  search backward from `result` proves that no state is a dead end.
  The test types out the points table by hand, and does not import
  `totalPoints`. In each game:
  - every state before `result` has at least one choice
  - at `result`, `hired` equals "not jailed, and 6 points or more"
  - a player who is not likable is never hired
  - money is never below 0 or above 60
  - no jailed player gets the cookie achievement (bug 9)
- The walk with Look 6 gives the same results as with Look 1.
- The walk collects all lines. The set has each line from "Jokes and
  branches that must survive" in the design. It has "Lovato", and it has
  no "Lavato".

**Commit:** `Add the interview, the result and a full story test`
