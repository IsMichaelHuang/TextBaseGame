// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import type { Sound } from '../audio/sound.ts'
import { createMuteButton } from './mute.ts'

function fakeSound(muted = false) {
  return {
    muted,
    unlock: () => {},
    blip: () => {},
    play: () => {},
    tick: () => {},
  } as Sound
}

describe('createMuteButton', () => {
  it('adds a button named Sound with id sound', () => {
    const root = document.createElement('div')
    createMuteButton(root, fakeSound())
    const b = root.querySelector('button')!
    expect(b.id).toBe('sound')
    expect(b.type).toBe('button')
    expect(b.textContent).toBe('Sound')
  })
  it('is pressed when the sound is on', () => {
    const root = document.createElement('div')
    createMuteButton(root, fakeSound(false))
    expect(root.querySelector('button')!.getAttribute('aria-pressed'))
      .toBe('true')
  })
  it('is not pressed when the sound is muted', () => {
    const root = document.createElement('div')
    createMuteButton(root, fakeSound(true))
    expect(root.querySelector('button')!.getAttribute('aria-pressed'))
      .toBe('false')
  })
  it('toggles the sound and the state on click', () => {
    const root = document.createElement('div')
    const sound = fakeSound()
    createMuteButton(root, sound)
    const b = root.querySelector('button')!
    b.click()
    expect(sound.muted).toBe(true)
    expect(b.getAttribute('aria-pressed')).toBe('false')
    b.click()
    expect(sound.muted).toBe(false)
    expect(b.getAttribute('aria-pressed')).toBe('true')
  })
})
