import {
  achievements,
  POINTS_NEEDED,
  scoreRows,
  totalPoints,
} from '../story/hiring.ts'
import type { GameState } from '../story/types.ts'
import { el } from './el.ts'

const STEP_MS = 350

export function showScorecard(
  root: HTMLElement,
  state: GameState,
  options: { instant: boolean; onRow?(): void },
): Promise<void> {
  root.replaceChildren()
  const title = state.jailed
    ? 'You went to jail'
    : state.hired
      ? 'You got the job!'
      : 'You did not get the job'
  const heading = el('h2', root)
  heading.tabIndex = -1
  heading.textContent = title
  const who = el('p', root, 'applicant')
  who.append('Applicant: ')
  el('span', who, 'player-name').textContent = state.profile.name

  // Parts that appear later keep the class "waiting" until their turn.
  const rows: HTMLElement[] = []
  if (!state.jailed) {
    const list = el('ul', root, 'rows')
    for (const row of scoreRows(state)) {
      const li = el('li', list, row.won ? 'waiting' : 'waiting missed')
      el('span', li, 'points').textContent = `+${row.won ? row.points : 0}`
      li.append(' ')
      el('span', li, 'label').textContent = row.label
      rows.push(li)
    }
    const points = totalPoints(state)
    const total = el('p', root, 'total waiting')
    total.textContent =
      `${points} ${points === 1 ? 'point' : 'points'}, ` +
      `${POINTS_NEEDED} needed`
    rows.push(total)
  }
  const block = el('div', root, 'achievements-block waiting')
  el('h3', block).textContent = 'Achievements'
  const list = el('ul', block, 'achievements')
  for (const line of achievements(state)) el('li', list).textContent = line
  const again = el('button', root, 'again')
  again.type = 'button'
  again.textContent = 'Play again'
  heading.focus()

  const reveal = (node: HTMLElement) => node.classList.remove('waiting')
  const now = options.instant || rows.length === 0
  if (now) [...rows, block].forEach(reveal)
  const timer = now
    ? undefined
    : setInterval(() => {
        const row = rows.shift()
        if (row) {
          reveal(row)
          return options.onRow?.()
        }
        reveal(block)
        clearInterval(timer)
      }, STEP_MS)
  return new Promise((resolve) => {
    again.onclick = () => {
      clearInterval(timer)
      root.replaceChildren()
      resolve()
    }
  })
}
