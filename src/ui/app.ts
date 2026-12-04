import { speakerSprite, staging } from '../art/staging.ts'
import { createSound } from '../audio/sound.ts'
import { createEngine } from '../story/engine.ts'
import { ROOMS } from '../story/rooms/index.ts'
import type { GameState, Profile, Speaker } from '../story/types.ts'
import { createChoices } from './choices.ts'
import { createDialogue } from './dialogue.ts'
import { el } from './el.ts'
import { keepFit } from './fit.ts'
import { askProfile } from './form.ts'
import { createHud } from './hud.ts'
import { createMotion } from './motion.ts'
import { createMuteButton } from './mute.ts'
import { portrait } from './portrait.ts'
import { showScorecard } from './scorecard.ts'
import { createStage } from './stage.ts'
import { showTitle } from './title.ts'

const NAMES: Record<Speaker, string> = {
  narrator: '',
  player: '',
  taxcula: 'Count Taxcula',
  techlead: 'TechLead',
  officer: 'Officer',
  demi: 'Demi Lovato',
  scout: 'Scout Leader',
  manager: 'Manager',
}

export function startApp(root: HTMLElement): void {
  const motion = createMotion()
  const sound = createSound({
    storage: () => localStorage,
    audio: () => new AudioContext(),
  })
  // The first touch or key press may start the sound. Capture runs first.
  // A touch pointerdown is no user activation, so Safari on iPhone needs
  // the later events. `unlock` is safe to call often.
  const gestures = [
    'pointerdown',
    'pointerup',
    'touchend',
    'click',
    'keydown',
  ]
  for (const type of gestures) {
    document.addEventListener(type, () => sound.unlock(), true)
  }
  // The body tells the style sheet to hold still.
  const still = () => document.body.classList.toggle('still', !motion.on)
  motion.onChange(still)
  still()
  const toggles = document.querySelector<HTMLElement>('.toggles')
  if (toggles) createMuteButton(toggles, sound)
  const button = document.querySelector<HTMLButtonElement>('#motion')
  if (button) {
    button.hidden = false // the page hides it until the script runs
    const show = () => button.setAttribute('aria-pressed', String(motion.on))
    button.addEventListener('click', () => motion.toggle())
    motion.onChange(show)
    show()
  }

  const hudRoot = el('div', root, 'hud')
  const canvas = el('canvas', el('div', root, 'stage'))
  const text = el('div', root, 'text')
  keepFit(text)
  const dialogueRoot = el('div', text, 'dialogue')
  const choicesRoot = el('div', text, 'choices')
  const screen = el('div', text, 'screen')
  const names = { ...NAMES }
  const engine = createEngine(ROOMS)
  const stage = createStage(canvas, motion)
  const hud = createHud(hudRoot, motion)
  let current: GameState | undefined
  const dialogue = createDialogue(dialogueRoot, names, (speaker) => {
    const id = current && speakerSprite(speaker, current)
    return id ? portrait(id) : null
  })
  const choices = createChoices(choicesRoot)

  // The title, the form and the score card use the screen. A game uses
  // the bar, the dialogue and the choices.
  const mode = (game: boolean) => {
    hudRoot.hidden = dialogueRoot.hidden = choicesRoot.hidden = !game
    if (!game) dialogue.clear()
    screen.hidden = game
  }

  async function play(profile: Profile) {
    names.player = profile.name
    let step = engine.start(profile)
    let room = ''
    mode(true)
    for (;;) {
      const { state, lines } = step
      current = state
      stage.show(staging(state))
      if (state.room !== room) hud.set(state)
      room = state.room
      await dialogue.play(lines, {
        // A getter: the player can turn motion off during a step.
        get instant() {
          return !motion.on
        },
        onLine(line) {
          stage.setPoses(line.poses ?? {})
          if (!line.cue) return
          stage.cue(line.cue, state)
          hud.apply(line.cue, state)
          sound.play(line.cue)
        },
        onLetter: (speaker) => sound.blip(speaker),
      })
      hud.set(state)
      const options = engine.choices(state)
      if (options.length === 0) return state
      choicesRoot.classList.toggle('many', options.length > 6)
      const id = await choices.ask(options)
      step = engine.pick(state, id)
    }
  }

  async function run() {
    stage.show({ scene: 'title', actors: [] })
    mode(false)
    await showTitle(screen)
    let profile: Profile | undefined
    for (;;) {
      mode(false)
      stage.show({ scene: 'title', actors: [] })
      profile = await askProfile(screen, profile)
      const last = await play(profile)
      mode(false)
      await showScorecard(screen, last, {
        instant: !motion.on,
        onRow: () => sound.tick(),
      })
    }
  }
  void run()
}
