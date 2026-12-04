import type { Line, Speaker } from '../types.ts'

// One spoken line. Without a speaker, the narrator says it.
export const say = (text: string, speaker: Speaker = 'narrator'): Line => ({
  speaker,
  text,
})
