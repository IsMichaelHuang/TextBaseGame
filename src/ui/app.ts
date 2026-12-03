import { staging } from '../art/staging.ts'
import { createEngine } from '../story/engine.ts'
import { ROOMS } from '../story/rooms/index.ts'
import type { Profile, Speaker } from '../story/types.ts'
import { createChoices } from './choices.ts'
import { createDialogue } from './dialogue.ts'
import { el } from './el.ts'
import { askProfile } from './form.ts'
import { createHud } from './hud.ts'
import { createMotion } from './motion.ts'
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
  const button = document.querySelector<HTMLButtonElement>('#motion')
  if (button) {
    const show = () => button.setAttribute('aria-pressed', String(motion.on))
    button.addEventListener('click', () => motion.toggle())
    motion.onChange(show)
    show()
  }

  const hudRoot = el('div', root, 'hud')
  const canvas = el('canvas', el('div', root, 'stage'))
  const text = el('div', root, 'text')
  const dialogueRoot = el('div', text, 'dialogue')
  const choicesRoot = el('div', text, 'choices')
  const screen = el('div', text, 'screen')
  const names = { ...NAMES }
  const engine = createEngine(ROOMS)
  const stage = createStage(canvas, motion)
  const hud = createHud(hudRoot)
  const dialogue = createDialogue(dialogueRoot, names)
  const choices = createChoices(choicesRoot)

  // The title, the form and the score card use the screen. A game uses
  // the bar, the dialogue and the choices.
  const mode = (game: boolean) => {
    hudRoot.hidden = dialogueRoot.hidden = choicesRoot.hidden = !game
    screen.hidden = game
  }

  async function play(profile: Profile) {
    names.player = profile.name
    let step = engine.start(profile)
    let room = ''
    mode(true)
    for (;;) {
      const { state, lines } = step
      stage.show(staging(state))
      if (state.room !== room) hud.set(state)
      room = state.room
      await dialogue.play(lines, {
        // A getter: the player can turn motion off during a step.
        get instant() {
          return !motion.on
        },
        onLine: (line) => line.cue && hud.apply(line.cue, state),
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
      await showScorecard(screen, last, { instant: !motion.on })
    }
  }
  void run()
}
