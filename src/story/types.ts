// Shared story types. The rooms, the engine and the screen all use them.
// A cue or a pose is plain data. The screen decides what it means.
// "hit" is always the other person and "hurt" is always the player.

export type Gender = 'male' | 'female' | 'other'
export type Look = 1 | 2 | 3 | 4 | 5 | 6
export interface Profile {
  name: string
  gender: Gender
  ethnicity: string
  likable: boolean
  look: Look
}
export type RoomId =
  | 'crossroads'
  | 'taxcula'
  | 'techlead'
  | 'officer'
  | 'demi'
  | 'scouts'
  | 'interview'
  | 'result'
export type Cue =
  | 'hit'
  | 'hurt'
  | 'coins'
  | 'cookie'
  | 'jail'
  | 'hired'
  | 'rejected'
export type Speaker =
  | 'narrator'
  | 'player'
  | 'taxcula'
  | 'techlead'
  | 'officer'
  | 'demi'
  | 'scout'
  | 'manager'
export type PlayerPose = 'kick' | 'hurt' | 'cheer' | 'sad'
export type OtherPose = 'hit' | 'grab' | 'scared' | 'angry' | 'nod' | 'shake'
export interface Poses {
  player?: PlayerPose
  other?: OtherPose
}
export interface Line {
  speaker: Speaker
  text: string
  cue?: Cue
  poses?: Poses
}
export interface Choice {
  id: string
  label: string
}
export interface GameState {
  profile: Profile
  room: RoomId
  next: RoomId | null // set when a room is over
  money: number
  hasSubstance: boolean
  cookiesWon: boolean
  jailed: boolean
  hired: boolean
  fight: { player: number; techLead: number }
  quiz: { question: number; correct: number; strikes: number }
  cart: { boxes: number; favorites: number }
}
export interface Step {
  state: GameState
  lines: Line[]
}
export interface Room {
  title: string
  enter(state: GameState): Step
  choices(state: GameState): Choice[]
  pick(state: GameState, choiceId: string): Step
}
