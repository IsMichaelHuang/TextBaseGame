import type { Cue, Speaker } from '../story/types.ts'
import { CUES, TICK, VOICES, type Note } from './notes.ts'

export interface Sound {
  unlock(): void
  blip(speaker: Speaker): void
  play(cue: Cue): void
  tick(): void
  muted: boolean
}
export interface SoundParts {
  storage(): Storage
  audio(): AudioContext
}

const KEY = 'job-interview:muted'
const VOLUME = 0.15
const MAX_SOURCES = 8
const FADE = 0.004 // seconds, so that a note does not click

export function createSound(parts: SoundParts): Sound {
  let ctx: AudioContext | undefined
  let master: GainNode | undefined
  let active = 0
  let muted = false
  try {
    muted = parts.storage().getItem(KEY) === '1'
  } catch {
    // No storage: the sound is on for this visit.
  }

  const wake = () => {
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  function start(note: Note, noise: AudioBuffer | undefined) {
    if (!ctx || !master || active >= MAX_SOURCES) return
    const t = ctx.currentTime + note.at
    const end = t + note.len
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(note.vol, t + FADE)
    gain.gain.setValueAtTime(note.vol, Math.max(t + FADE, end - FADE))
    gain.gain.linearRampToValueAtTime(0, end)
    gain.connect(master)
    let src: OscillatorNode | AudioBufferSourceNode
    if (note.wave === 'noise' && noise) {
      src = ctx.createBufferSource()
      src.buffer = noise
    } else {
      src = ctx.createOscillator()
      src.type = note.wave === 'noise' ? 'square' : note.wave
      src.frequency.setValueAtTime(note.from, t)
      src.frequency.exponentialRampToValueAtTime(note.to, end)
    }
    src.connect(gain)
    active++
    src.onended = () => {
      active--
      src.disconnect()
      gain.disconnect()
    }
    src.start(t)
    src.stop(end)
  }

  function sing(notes: Note[]) {
    if (muted || !ctx) return
    try {
      let noise: AudioBuffer | undefined
      if (notes.some((n) => n.wave === 'noise')) {
        const size = Math.ceil(ctx.sampleRate)
        noise = ctx.createBuffer(1, size, ctx.sampleRate)
        const data = noise.getChannelData(0)
        for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1
      }
      notes.forEach((n) => start(n, noise))
    } catch {
      // A broken audio system means a silent game.
    }
  }

  return {
    unlock() {
      try {
        if (!ctx) {
          ctx = parts.audio()
          master = ctx.createGain()
          master.gain.value = muted ? 0 : VOLUME
          master.connect(ctx.destination)
          document.addEventListener('visibilitychange', () => {
            if (!ctx) return
            if (document.hidden) ctx.suspend().catch(() => {})
            else wake()
          })
        }
        wake()
      } catch {
        ctx = undefined
      }
    },
    blip: (speaker) => sing([VOICES[speaker]]),
    play: (cue) => sing(CUES[cue]),
    tick: () => sing(TICK),
    get muted() {
      return muted
    },
    set muted(value) {
      muted = value
      if (master) master.gain.value = value ? 0 : VOLUME
      try {
        parts.storage().setItem(KEY, value ? '1' : '0')
      } catch {
        // The choice lasts only for this visit.
      }
    },
  }
}
