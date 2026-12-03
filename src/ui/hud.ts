import { ROOMS } from '../story/rooms/index.ts'
import type { Cue, GameState } from '../story/types.ts'
import { el } from './el.ts'

export interface Hud {
  set(state: GameState): void
  apply(cue: Cue, state: GameState): void
}

const HEARTS = 3

export function createHud(root: HTMLElement): Hud {
  const title = el('h2', root)
  const money = el('span', root, 'money')
  const hearts = el('div', root, 'hearts')
  hearts.hidden = true
  hearts.setAttribute('aria-hidden', 'true')
  const row = (cls: string, who: string) => {
    const box = el('span', hearts, `side ${cls}`)
    el('span', box, 'who').textContent = who
    return Array.from({ length: HEARTS }, () => el('span', box, 'heart'))
  }
  const youHearts = row('you', 'You')
  const leadHearts = row('techlead', 'TechLead')
  // The pictures are hidden from a screen reader. This text is not.
  const health = el('span', root, 'health visually-hidden')
  health.hidden = true
  const status = el('div', root, 'visually-hidden')
  status.setAttribute('role', 'status')

  // What the bar shows now. A cue changes one part at a time.
  const shown = { room: '', money: 0, player: HEARTS, techLead: HEARTS }
  const healthText = () =>
    `Your health: ${shown.player} of ${HEARTS}. ` +
    `TechLead: ${shown.techLead} of ${HEARTS}.`

  function draw(announce: boolean, fight: boolean) {
    const before = { money: money.textContent, health: health.textContent }
    money.textContent = `$${shown.money}`
    youHearts.forEach((h, i) => h.classList.toggle('off', i >= shown.player))
    leadHearts.forEach((h, i) =>
      h.classList.toggle('off', i >= shown.techLead),
    )
    hearts.hidden = health.hidden = !fight
    health.textContent = healthText()
    if (!announce) return
    const said: string[] = []
    if (before.money && before.money !== money.textContent) {
      said.push(`You have ${money.textContent}.`)
    }
    if (fight && before.health !== health.textContent) {
      said.push(health.textContent)
    }
    if (said.length) status.textContent = said.join(' ')
  }

  return {
    set(state) {
      // A new room or a new game starts silent.
      const same = shown.room === state.room
      shown.room = state.room
      shown.money = state.money
      shown.player = state.fight.player
      shown.techLead = state.fight.techLead
      title.textContent = ROOMS[state.room].title
      draw(same, state.room === 'techlead')
    },
    apply(cue, state) {
      if (cue === 'coins' || cue === 'cookie') shown.money = state.money
      else if (cue === 'hit') shown.techLead = state.fight.techLead
      else if (cue === 'hurt') shown.player = state.fight.player
      else return
      draw(true, state.room === 'techlead')
    },
  }
}
