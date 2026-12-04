// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newGame } from '../story/engine.ts'
import type { GameState, Profile, RoomId } from '../story/types.ts'
import { createHud, type Hud } from './hud.ts'
import type { Motion } from './motion.ts'

/** A motion that the test can switch. */
function fakeMotion(start: boolean) {
  const listeners: ((on: boolean) => void)[] = []
  const motion: Motion = {
    on: start,
    toggle() {},
    onChange: (l) => void listeners.push(l),
  }
  const set = (on: boolean) => {
    motion.on = on
    listeners.forEach((l) => l(on))
  }
  return { motion, set }
}

const profile: Profile = {
  name: 'Ann',
  gender: 'female',
  ethnicity: 'Asian',
  likable: true,
  look: 1,
}
const game = (patch: Partial<GameState> = {}): GameState => ({
  ...newGame(profile),
  ...patch,
})
const room = (id: RoomId, patch: Partial<GameState> = {}) =>
  game({ room: id, ...patch })

let root: HTMLElement
let hud: Hud
const q = (sel: string) => root.querySelector(sel) as HTMLElement
const said = () => q('[role=status]').textContent
const full = (side: string) =>
  root.querySelectorAll(`.${side} .heart:not(.off)`).length

beforeEach(() => {
  root = document.createElement('div')
  document.body.replaceChildren(root)
  hud = createHud(root, fakeMotion(false).motion)
})

describe('hud', () => {
  it('shows the room title as an h2 and the money', () => {
    hud.set(room('taxcula', { money: 40 }))
    expect(q('h2').textContent).toBe('North: Tax Collector')
    expect(q('.money').textContent).toBe('$40')
  })

  it('shows the hearts only in the TechLead room', () => {
    hud.set(room('taxcula'))
    expect(q('.hearts').hidden).toBe(true)
    hud.set(room('techlead', { fight: { player: 2, techLead: 1 } }))
    expect(q('.hearts').hidden).toBe(false)
    expect(full('you')).toBe(2)
    expect(full('techlead')).toBe(1)
    expect(root.querySelectorAll('.heart')).toHaveLength(6)
  })

  it('hides the pictures from a screen reader and gives a text', () => {
    hud.set(room('techlead', { fight: { player: 2, techLead: 1 } }))
    for (const h of root.querySelectorAll('.hearts .heart')) {
      expect(h.closest('[aria-hidden=true]')).not.toBeNull()
    }
    expect(q('.health').textContent).toBe(
      'Your health: 2 of 3. TechLead: 1 of 3.',
    )
    expect(q('.health').closest('[aria-hidden=true]')).toBeNull()
  })

  it('has a status region that is hidden from view only', () => {
    expect(q('[role=status]').classList.contains('visually-hidden')).toBe(
      true,
    )
  })

  it('moves the money on coins and cookie, and nothing else', () => {
    const state = room('taxcula', {
      money: 60,
      fight: { player: 1, techLead: 0 },
    })
    hud.set(room('taxcula', { money: 0 }))
    hud.apply('hit', state)
    hud.apply('hurt', state)
    hud.apply('jail', state)
    hud.apply('hired', state)
    hud.apply('rejected', state)
    expect(q('.money').textContent).toBe('$0')
    hud.apply('coins', state)
    expect(q('.money').textContent).toBe('$60')
    hud.apply('cookie', room('scouts', { money: 55 }))
    expect(q('.money').textContent).toBe('$55')
  })

  it('moves TechLead health on hit and your health on hurt', () => {
    hud.set(room('techlead'))
    const after = room('techlead', {
      money: 9,
      fight: { player: 2, techLead: 1 },
    })
    hud.apply('hit', after)
    expect(full('techlead')).toBe(1)
    expect(full('you')).toBe(3)
    expect(q('.money').textContent).toBe('$0')
    hud.apply('hurt', after)
    expect(full('you')).toBe(2)
    expect(q('.health').textContent).toBe(
      'Your health: 2 of 3. TechLead: 1 of 3.',
    )
  })

  it('says the money after a change', () => {
    hud.set(room('taxcula'))
    hud.apply('coins', room('taxcula', { money: 40 }))
    expect(said()).toBe('You have $40.')
  })

  it('says the health after a health change', () => {
    hud.set(room('techlead'))
    hud.apply('hit', room('techlead', { fight: { player: 3, techLead: 2 } }))
    expect(said()).toBe('Your health: 3 of 3. TechLead: 2 of 3.')
  })

  it('says nothing again when set shows what apply showed', () => {
    hud.set(room('taxcula'))
    const state = room('taxcula', { money: 60 })
    hud.apply('coins', state)
    q('[role=status]').textContent = ''
    hud.set(state)
    expect(said()).toBe('')
  })

  it('says the change that no cue showed', () => {
    hud.set(room('taxcula'))
    hud.set(room('taxcula', { money: 5 }))
    expect(said()).toBe('You have $5.')
  })

  it('says nothing when a new game starts or a room starts', () => {
    hud.set(room('result', { money: 20 }))
    hud.set(game())
    expect(said()).toBe('')
    expect(q('.money').textContent).toBe('$0')
    hud.set(room('techlead'))
    expect(said()).toBe('')
  })
})

describe('hud with motion', () => {
  let fake = fakeMotion(true)
  const turn = (on: boolean) => fake.set(on)
  beforeEach(() => {
    vi.useFakeTimers()
    fake = fakeMotion(true)
    root = document.createElement('div')
    document.body.replaceChildren(root)
    hud = createHud(root, fake.motion)
  })
  afterEach(() => vi.useRealTimers())

  it('ticks the money in whole dollars and ends on the new value', () => {
    hud.set(room('taxcula'))
    hud.apply('coins', room('taxcula', { money: 40 }))
    vi.advanceTimersByTime(250)
    const mid = Number(q('.money').textContent?.slice(1))
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(40)
    expect(Number.isInteger(mid)).toBe(true)
    vi.advanceTimersByTime(300)
    expect(q('.money').textContent).toBe('$40')
  })

  it('says only the final value, once', () => {
    hud.set(room('taxcula'))
    hud.apply('coins', room('taxcula', { money: 40 }))
    expect(said()).toBe('You have $40.')
    vi.advanceTimersByTime(250)
    expect(said()).toBe('You have $40.')
  })

  it('lets set end a running count with the right value', () => {
    hud.set(room('taxcula'))
    hud.apply('coins', room('taxcula', { money: 40 }))
    vi.advanceTimersByTime(100)
    hud.set(room('taxcula', { money: 40 }))
    expect(q('.money').textContent).toBe('$40')
    vi.advanceTimersByTime(600)
    expect(q('.money').textContent).toBe('$40')
  })

  it('ends a running count at once when motion goes off', () => {
    hud.set(room('taxcula'))
    hud.apply('coins', room('taxcula', { money: 40 }))
    vi.advanceTimersByTime(100)
    expect(q('.money').textContent).not.toBe('$40')
    turn(false)
    expect(q('.money').textContent).toBe('$40')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('changes at once when motion is off', () => {
    turn(false)
    hud.set(room('taxcula'))
    hud.apply('coins', room('taxcula', { money: 40 }))
    expect(q('.money').textContent).toBe('$40')
  })

  it('breaks a heart that goes off, and only then', () => {
    hud.set(room('techlead'))
    expect(root.querySelectorAll('.break')).toHaveLength(0)
    hud.apply('hurt', room('techlead', { fight: { player: 2, techLead: 3 } }))
    expect(root.querySelectorAll('.you .heart.off.break')).toHaveLength(1)
    turn(false)
    hud.apply('hit', room('techlead', { fight: { player: 2, techLead: 2 } }))
    expect(root.querySelectorAll('.techlead .heart.off')).toHaveLength(1)
    expect(root.querySelectorAll('.techlead .break')).toHaveLength(0)
  })
})
