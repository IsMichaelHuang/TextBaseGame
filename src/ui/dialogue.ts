import type { Line, Speaker } from '../story/types.ts'
import { el } from './el.ts'

export interface DialogueOptions {
  instant: boolean // reduced motion
  onLine?(line: Line): void
  onLetter?(speaker: Speaker): void
}
export interface Dialogue {
  play(lines: Line[], options: DialogueOptions): Promise<void>
  /** Empty the live region, for the title, the form and the score card. */
  clear(): void
}

const STEP_MS = 30
const LETTER_MS = 10
const LINE_MS = 1200
const pieces = new Intl.Segmenter()

export function createDialogue(
  root: HTMLElement,
  names: Record<Speaker, string>,
  portraitOf: (speaker: Speaker) => HTMLCanvasElement | null = () => null,
): Dialogue {
  // The head of the speaker. The narrator has none.
  const frame = el('div', root, 'dialogue-portrait')
  frame.setAttribute('aria-hidden', 'true')
  frame.hidden = true
  const name = el('div', root, 'dialogue-name')
  const text = el('p', root, 'dialogue-text')
  text.setAttribute('aria-hidden', 'true')
  const typed = el('span', text, 'typed')
  const rest = el('span', text, 'untyped')
  // Outside of the box, which is hidden before the game. A region that
  // is new in the page often loses its first text for a screen reader.
  const live = el('div', root, 'dialogue-live visually-hidden')
  root.before(live)
  live.id = 'dialogue-line'
  live.setAttribute('role', 'status')
  const button = el('button', root, 'dialogue-next')
  button.type = 'button'
  button.textContent = 'Next'
  button.hidden = true
  // A held Enter key would click again and again.
  button.addEventListener('keydown', (e) => {
    if (e.repeat) e.preventDefault()
  })

  function play(lines: Line[], options: DialogueOptions) {
    if (lines.length === 0) return Promise.resolve()
    return new Promise<void>((resolve) => {
      let index = -1
      let chars: string[] = []
      let shown = 0
      let began = 0
      let timer: ReturnType<typeof setInterval> | undefined

      const show = (count: number) => {
        shown = count
        typed.textContent = chars.slice(0, count).join('')
        rest.textContent = chars.slice(count).join('')
      }
      const finish = () => {
        clearInterval(timer)
        timer = undefined
        show(chars.length)
      }
      const end = () => {
        finish()
        button.onclick = null
        button.hidden = true
        resolve()
      }
      const done = () => shown === chars.length
      const begin = () => {
        const line = lines[++index]
        chars = [...pieces.segment(line.text)].map((p) => p.segment)
        const who = line.speaker === 'narrator' ? '' : names[line.speaker]
        name.textContent = who
        const head = portraitOf(line.speaker)
        frame.hidden = !head
        if (head) frame.replaceChildren(head)
        const said = who ? `${who}: ${line.text}` : line.text
        // The same text again is not spoken. A no-break space changes it.
        live.textContent =
          said === live.textContent ? `${said}\u00a0` : said
        show(0)
        options.onLine?.(line)
        if (options.instant) {
          finish()
          return lastLine()
        }
        began = performance.now()
        const each = Math.min(LETTER_MS, LINE_MS / chars.length)
        timer = setInterval(() => {
          const count = Math.min(
            chars.length,
            Math.floor((performance.now() - began) / each),
          )
          if (count === shown) return
          show(count)
          if (!/\s/.test(chars[count - 1])) options.onLetter?.(line.speaker)
          if (done()) lastLine()
        }, STEP_MS)
      }
      const lastLine = () => {
        clearInterval(timer)
        if (index === lines.length - 1) end()
      }

      button.hidden = false
      button.focus()
      button.onclick = () => {
        if (!done()) finish()
        else if (index < lines.length - 1) return begin()
        lastLine()
      }
      begin()
    })
  }
  return {
    play,
    clear: () => void (live.textContent = ''),
  }
}
