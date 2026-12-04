import { FULL_HEALTH } from '../story/engine.ts'
import { ROOMS } from '../story/rooms/index.ts'
import type { Cue, GameState } from '../story/types.ts'
import { el } from './el.ts'
import type { Motion } from './motion.ts'

export interface Hud {
  set(state: GameState): void
  apply(cue: Cue, state: GameState): void
}

const COUNT_MS = 500

export function createHud(root: HTMLElement, motion: Motion): Hud {
  const title = el('h2', root)
  const money = el('span', root, 'money')
  const hearts = el('div', root, 'hearts')
  hearts.hidden = true
  hearts.setAttribute('aria-hidden', 'true')
  const row = (cls: string, who: string) => {
    const box = el('span', hearts, `side ${cls}`)
    el('span', box, 'who').textContent = who
    return Array.from({ length: FULL_HEALTH }, () =>
      el('span', box, 'heart'),
    )
  }
  const youHearts = row('you', 'You')
  const leadHearts = row('techlead', 'TechLead')
  // The pictures are hidden from a screen reader. This text is not.
  const health = el('span', root, 'health visually-hidden')
  health.hidden = true
  const status = el('div', root, 'visually-hidden')
  status.setAttribute('role', 'status')

  // What the bar shows now. A cue changes one part at a time.
  const shown = {
    room: '',
    money: 0,
    player: FULL_HEALTH,
    techLead: FULL_HEALTH,
  }
  const healthText = () =>
    `Your health: ${shown.player} of ${FULL_HEALTH}. ` +
    `TechLead: ${shown.techLead} of ${FULL_HEALTH}.`

  // The counter ticks from the old value to the new one. `target` is the
  // value that it heads for. Only the target is ever announced.
  let target = ''
  let frameId = 0
  const stopCount = () => {
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
  }
  function count(from: number, to: number) {
    stopCount()
    const begin = performance.now()
    const frame = () => {
      const t = Math.min(1, (performance.now() - begin) / COUNT_MS)
      money.textContent = `$${Math.round(from + (to - from) * t)}`
      frameId = t < 1 ? requestAnimationFrame(frame) : 0
    }
    frame()
  }

  // Motion off ends a running count with the final value.
  motion.onChange((on) => {
    if (on || !target) return
    stopCount()
    money.textContent = target
  })

  function setHearts(list: HTMLElement[], left: number, animate: boolean) {
    list.forEach((heart, i) => {
      const off = i >= left
      // A heart that goes off breaks. The style sheet draws the crack.
      if (off && animate && !heart.classList.contains('off')) {
        heart.classList.add('break')
        heart.addEventListener(
          'animationend',
          () => heart.classList.remove('break'),
          { once: true },
        )
      }
      if (!off) heart.classList.remove('break')
      heart.classList.toggle('off', off)
    })
  }

  function draw(announce: boolean, fight: boolean, tick = false) {
    const before = { money: target, health: health.textContent }
    const from = Number(money.textContent?.slice(1)) || 0
    target = `$${shown.money}`
    if (tick && motion.on && typeof requestAnimationFrame === 'function') {
      count(from, shown.money)
    } else {
      stopCount()
      money.textContent = target
    }
    setHearts(youHearts, shown.player, announce && motion.on)
    setHearts(leadHearts, shown.techLead, announce && motion.on)
    hearts.hidden = health.hidden = !fight
    health.textContent = healthText()
    if (!announce) return
    const said: string[] = []
    if (before.money && before.money !== target) {
      said.push(`You have ${target}.`)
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
      let tick = false
      if (cue === 'coins' || cue === 'cookie') {
        shown.money = state.money
        tick = true
      } else if (cue === 'hit') shown.techLead = state.fight.techLead
      else if (cue === 'hurt') shown.player = state.fight.player
      else return
      draw(true, state.room === 'techlead', tick)
    },
  }
}
