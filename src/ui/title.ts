import { el } from './el.ts'

const DISCLAIMER =
  'Disclaimer: Job Interview is a satire, parody, commentary, and ' +
  'entertainment, which may or may not use actual names, often in ' +
  'quasi-real and/or fictitious narration. All narration in Job ' +
  'Interview is fiction, hence constitutes as fake. This media is only for ' +
  'entertainment purposes.'
const HELP =
  'To play this game, pick the option that you desire. Have fun, and ' +
  'good luck at getting to, and getting accepted at, your job interview.'

export function showTitle(root: HTMLElement): Promise<void> {
  root.replaceChildren()
  el('h2', root).textContent = 'A Welcome Message'
  el('p', root, 'disclaimer').textContent = DISCLAIMER
  el('p', root, 'credit').textContent = 'Michael Huang, July 29, 2021'
  const play = el('button', root, 'play')
  play.type = 'button'
  play.textContent = 'Play'
  const how = el('button', root, 'how')
  how.type = 'button'
  how.textContent = 'How to play'
  how.setAttribute('aria-controls', 'how-to-play')
  how.setAttribute('aria-expanded', 'false')
  const help = el('p', root, 'help')
  help.id = 'how-to-play'
  help.hidden = true
  help.textContent = HELP
  how.onclick = () => {
    help.hidden = !help.hidden
    how.setAttribute('aria-expanded', String(!help.hidden))
  }
  play.focus()
  return new Promise((resolve) => {
    play.onclick = () => {
      root.replaceChildren()
      resolve()
    }
  })
}
