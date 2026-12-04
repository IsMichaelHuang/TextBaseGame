// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CUES, TICK, VOICES } from './notes.ts'
import { createSound } from './sound.ts'
import type { Cue, Speaker } from '../story/types.ts'

interface FakeSource {
  connect: () => void
  disconnect: ReturnType<typeof vi.fn>
  type?: string
  frequency: { setValueAtTime: ReturnType<typeof vi.fn> }
  start: ReturnType<typeof vi.fn>
  stop: ReturnType<typeof vi.fn>
  onended: (() => void) | null
}

function fakeAudio(state = 'running') {
  const sources: FakeSource[] = []
  const gains: { gain: { value: number } }[] = []
  const source = (): FakeSource => ({
    connect: () => {},
    disconnect: vi.fn(),
    frequency: {
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    } as FakeSource['frequency'],
    start: vi.fn(),
    stop: vi.fn(),
    onended: null,
  })
  const ctx = {
    state,
    currentTime: 0,
    sampleRate: 8000,
    destination: {},
    resume: vi.fn(() => Promise.resolve()),
    suspend: vi.fn(() => {
      ctx.state = 'suspended'
      return Promise.resolve()
    }),
    createOscillator: () => {
      const s = source()
      sources.push(s)
      return s
    },
    createBuffer: (_c: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    }),
    createBufferSource: () => {
      const s = source()
      s.type = 'noise'
      sources.push(s)
      return s
    },
    createGain: () => {
      const g = {
        gain: {
          value: 1,
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          cancelScheduledValues: vi.fn(),
        },
        connect: () => {},
        disconnect: vi.fn(),
      }
      gains.push(g)
      return g
    },
  }
  return { ctx, sources, gains }
}

function memory(initial: Record<string, string> = {}) {
  const data = { ...initial }
  return {
    data,
    storage: {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => void (data[k] = v),
    } as unknown as Storage,
  }
}

function setup(initial: Record<string, string> = {}, state = 'running') {
  const a = fakeAudio(state)
  const m = memory(initial)
  const sound = createSound({
    storage: () => m.storage,
    audio: () => a.ctx as unknown as AudioContext,
  })
  return { ...a, m, sound }
}

const added: EventListenerOrEventListenerObject[] = []
const realAdd = document.addEventListener.bind(document)
beforeEach(() => {
  vi.spyOn(document, 'addEventListener').mockImplementation(
    (type: string, fn: EventListenerOrEventListenerObject) => {
      if (type === 'visibilitychange') added.push(fn)
      realAdd(type, fn)
    },
  )
})
afterEach(() => {
  vi.restoreAllMocks()
  added.splice(0).forEach((f) =>
    document.removeEventListener('visibilitychange', f),
  )
  vi.unstubAllGlobals()
})

const SPEAKERS = Object.keys(VOICES) as Speaker[]
const CUE_NAMES = Object.keys(CUES) as Cue[]

describe('createSound', () => {
  it('makes no sound before unlock', () => {
    const { sound, sources } = setup()
    sound.blip('demi')
    sound.play('hit')
    sound.tick()
    expect(sources).toHaveLength(0)
  })
  it('makes no audio context until unlock', () => {
    const audio = vi.fn()
    createSound({ storage: () => memory().storage, audio })
    expect(audio).not.toHaveBeenCalled()
  })
  it('plays a blip, a cue and a tick after unlock', () => {
    const { sound, sources } = setup()
    sound.unlock()
    sound.blip('demi')
    expect(sources.length).toBe(1)
    sound.play('coins')
    expect(sources.length).toBe(1 + CUES.coins.length)
    sound.tick()
    expect(sources.length).toBe(1 + CUES.coins.length + TICK.length)
    sources.forEach((s) => expect(s.start).toHaveBeenCalled())
  })
  it('stops each source and disconnects it at its end', () => {
    const { sound, sources } = setup()
    sound.unlock()
    sound.blip('officer')
    expect(sources[0].stop).toHaveBeenCalled()
    sources[0].onended?.()
    expect(sources[0].disconnect).toHaveBeenCalled()
  })
  it('makes the audio once and wakes it on each unlock', () => {
    const { ctx } = setup({}, 'suspended')
    const audio = vi.fn(() => ctx as unknown as AudioContext)
    const s = createSound({ storage: () => memory().storage, audio })
    s.unlock()
    s.unlock()
    expect(audio).toHaveBeenCalledTimes(1)
    expect(ctx.resume).toHaveBeenCalledTimes(2)
  })
  it('does not wake audio that is running', () => {
    const { sound, ctx } = setup()
    sound.unlock()
    sound.unlock()
    expect(ctx.resume).not.toHaveBeenCalled()
  })
  it('catches a rejected resume', async () => {
    const { sound, ctx } = setup({}, 'suspended')
    ctx.resume.mockReturnValue(Promise.reject(new Error('no')))
    const seen = vi.fn()
    process.on('unhandledRejection', seen)
    sound.unlock()
    sound.unlock()
    await new Promise((r) => setTimeout(r, 10))
    process.off('unhandledRejection', seen)
    expect(seen).not.toHaveBeenCalled()
  })
  it('plays all notes of a cue while a beep plays', () => {
    const { sound, sources } = setup()
    sound.unlock()
    sound.blip('demi')
    sound.play('hired')
    expect(sources).toHaveLength(1 + CUES.hired.length)
    sources.forEach((s) => expect(s.start).toHaveBeenCalled())
  })
  it('plays two cues in a row completely', () => {
    const { sound, sources } = setup()
    sound.unlock()
    sound.play('hired')
    sound.play('hired')
    expect(sources).toHaveLength(2 * CUES.hired.length)
  })
  it('skips a fifth beep and plays the next one after an end', () => {
    const { sound, sources } = setup()
    sound.unlock()
    for (let i = 0; i < 4; i++) sound.blip('demi')
    sound.blip('demi')
    sound.tick()
    expect(sources).toHaveLength(4)
    sources[0].onended?.()
    sound.blip('demi')
    expect(sources).toHaveLength(5)
  })
  it('plays nothing while the audio is not running', () => {
    const { sound, sources, ctx } = setup()
    sound.unlock()
    ctx.state = 'suspended'
    sound.play('hit')
    sound.blip('demi')
    sound.tick()
    expect(sources).toHaveLength(0)
    ctx.state = 'running'
    sound.tick()
    expect(sources).toHaveLength(TICK.length)
  })
  it('schedules the start and stop of a cue as in the table', () => {
    const { sound, sources } = setup()
    sound.unlock()
    sound.play('coins')
    CUES.coins.forEach((n, i) => {
      expect(sources[i].start).toHaveBeenCalledWith(n.at)
      expect(sources[i].stop).toHaveBeenCalledWith(n.at + n.len)
    })
  })
  it('adds one listener after two failed starts and a good one', () => {
    const { ctx } = setup()
    const seen = vi.spyOn(document, 'addEventListener')
    let tries = 0
    const s = createSound({
      storage: () => memory().storage,
      audio: () => {
        if (++tries < 3) throw new Error('no')
        return ctx as unknown as AudioContext
      },
    })
    s.unlock()
    s.unlock()
    s.unlock()
    const calls = seen.mock.calls.filter((c) => c[0] === 'visibilitychange')
    expect(calls).toHaveLength(1)
    seen.mockRestore()
  })
  it('does not wake the audio in a hidden tab', () => {
    const { sound, ctx } = setup({}, 'suspended')
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    sound.unlock()
    sound.unlock()
    expect(ctx.resume).not.toHaveBeenCalled()
    hidden.mockRestore()
  })
  it('pauses when the tab is hidden and wakes when it shows', () => {
    const { sound, ctx } = setup()
    const hidden = vi.spyOn(document, 'hidden', 'get')
    sound.unlock()
    hidden.mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(ctx.suspend).toHaveBeenCalled()
    hidden.mockReturnValue(false)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(ctx.resume).toHaveBeenCalled()
    hidden.mockRestore()
  })
  it('does nothing on a visibility change before unlock', () => {
    const { ctx } = setup()
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
    document.dispatchEvent(new Event('visibilitychange'))
    hidden.mockRestore()
    expect(ctx.suspend).not.toHaveBeenCalled()
  })
})

describe('muted', () => {
  it('starts on when the storage is empty or odd', () => {
    expect(setup().sound.muted).toBe(false)
    expect(setup({ 'job-interview:muted': 'x' }).sound.muted).toBe(false)
  })
  it('reads 1 as muted', () => {
    expect(setup({ 'job-interview:muted': '1' }).sound.muted).toBe(true)
  })
  it('writes 1 and 0 to storage', () => {
    const { sound, m } = setup()
    sound.muted = true
    expect(m.data['job-interview:muted']).toBe('1')
    sound.muted = false
    expect(m.data['job-interview:muted']).toBe('0')
  })
  it('survives a second createSound', () => {
    const a = setup()
    a.sound.muted = true
    const b = createSound({
      storage: () => a.m.storage,
      audio: () => a.ctx as unknown as AudioContext,
    })
    expect(b.muted).toBe(true)
  })
  it('makes no oscillator when muted', () => {
    const { sound, sources } = setup({ 'job-interview:muted': '1' })
    sound.unlock()
    sound.blip('demi')
    sound.play('hit')
    sound.tick()
    expect(sources).toHaveLength(0)
  })
  it('sets the master gain to 0 in the middle of a sound', () => {
    const { sound, gains } = setup()
    sound.unlock()
    sound.play('jail')
    const master = gains[0]
    expect(master.gain.value).toBeGreaterThan(0)
    sound.muted = true
    expect(master.gain.value).toBe(0)
    sound.muted = false
    expect(master.gain.value).toBeGreaterThan(0)
  })
})

describe('failures', () => {
  it('survives storage that throws', () => {
    const bad = {
      getItem: () => {
        throw new Error('no')
      },
      setItem: () => {
        throw new Error('no')
      },
    } as unknown as Storage
    const s = createSound({
      storage: () => bad,
      audio: () => fakeAudio().ctx as unknown as AudioContext,
    })
    expect(s.muted).toBe(false)
    expect(() => (s.muted = true)).not.toThrow()
  })
  it('survives a storage getter that throws', () => {
    const s = createSound({
      storage: () => {
        throw new Error('no')
      },
      audio: () => fakeAudio().ctx as unknown as AudioContext,
    })
    expect(s.muted).toBe(false)
    expect(() => (s.muted = true)).not.toThrow()
  })
  it('survives audio that throws', () => {
    const s = createSound({
      storage: () => memory().storage,
      audio: () => {
        throw new Error('no')
      },
    })
    expect(() => {
      s.unlock()
      s.blip('demi')
      s.play('hit')
      s.tick()
    }).not.toThrow()
  })
  it('survives an oscillator that throws', () => {
    const { sound, ctx } = setup()
    ctx.createOscillator = () => {
      throw new Error('no')
    }
    sound.unlock()
    expect(() => sound.play('coins')).not.toThrow()
  })
})

const every = () => [
  ...Object.values(CUES).flat(),
  ...TICK,
  ...Object.values(VOICES),
]

describe('note table', () => {
  it('has an entry for each speaker and each cue', () => {
    expect(SPEAKERS.sort()).toEqual(
      ['demi', 'manager', 'narrator', 'officer', 'player', 'scout',
        'taxcula', 'techlead'],
    )
    expect(CUE_NAMES.sort()).toEqual(
      ['coins', 'cookie', 'hired', 'hit', 'hurt', 'jail', 'rejected'],
    )
    CUE_NAMES.forEach((c) => expect(CUES[c].length).toBeGreaterThan(0))
  })
  it('ends every note in under 2 seconds', () => {
    every().forEach((x) => expect(x.at + x.len).toBeLessThan(2))
  })
  it('keeps each voice between 30 and 45 ms', () => {
    Object.values(VOICES).forEach((v) => {
      expect(v.len).toBeGreaterThanOrEqual(0.03)
      expect(v.len).toBeLessThanOrEqual(0.045)
    })
  })
  it('keeps every volume above 0 and at most 1', () => {
    every().forEach((x) => {
      expect(x.vol).toBeGreaterThan(0)
      expect(x.vol).toBeLessThanOrEqual(1)
      expect(x.from).toBeGreaterThan(0)
      expect(x.to).toBeGreaterThan(0)
    })
  })
})
