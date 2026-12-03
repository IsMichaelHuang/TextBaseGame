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
const MAX_SHORT = 4 // beeps and ticks at the same time
const FADE = 0.004 // seconds, so that a note does not click

export function createSound(parts: SoundParts): Sound {
  let ctx: AudioContext | undefined
  let master: GainNode | undefined
  let noise: AudioBuffer | null = null
  let short = 0
  let listening = false
  let muted = false
  try {
    muted = parts.storage().getItem(KEY) === '1'
  } catch {
    // No storage: the sound is on for this visit.
  }

  const wake = () => {
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  function start(note: Note, counted: boolean) {
    if (!ctx || !master) return
    const t = ctx.currentTime + note.at
    const end = t + note.len
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(note.vol, t + FADE)
    gain.gain.setValueAtTime(note.vol, Math.max(t + FADE, end - FADE))
    gain.gain.linearRampToValueAtTime(0, end)
    gain.connect(master)
    let src: OscillatorNode | AudioBufferSourceNode
    if (note.wave === 'noise') {
      src = ctx.createBufferSource()
      src.buffer = noise
    } else {
      src = ctx.createOscillator()
      src.type = note.wave
      src.frequency.setValueAtTime(note.from, t)
      src.frequency.exponentialRampToValueAtTime(note.to, end)
    }
    src.connect(gain)
    if (counted) short++
    src.onended = () => {
      if (counted) short--
      src.disconnect()
      gain.disconnect()
    }
    src.start(t)
    src.stop(end)
  }

  // A cue always plays in full. A beep or a tick can be skipped.
  function sing(notes: Note[], counted: boolean) {
    if (muted || !ctx || ctx.state !== 'running') return
    if (counted && short >= MAX_SHORT) return
    try {
      notes.forEach((n) => start(n, counted))
    } catch {
      // A broken audio system means a silent game.
    }
  }

  return {
    unlock() {
      try {
        if (!listening) {
          listening = true
          document.addEventListener('visibilitychange', () => {
            if (!ctx) return
            if (document.hidden) ctx.suspend().catch(() => {})
            else wake()
          })
        }
        if (!ctx) {
          const made = parts.audio()
          const size = Math.ceil(made.sampleRate)
          noise = made.createBuffer(1, size, made.sampleRate)
          const data = noise.getChannelData(0)
          for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1
          ctx = made
          master = ctx.createGain()
          master.gain.value = muted ? 0 : VOLUME
          master.connect(ctx.destination)
        }
        if (!document.hidden) wake()
      } catch {
        ctx = undefined
      }
    },
    blip: (speaker) => sing([VOICES[speaker]], true),
    play: (cue) => sing(CUES[cue], false),
    tick: () => sing(TICK, true),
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
