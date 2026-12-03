import type { Choice } from '../story/types.ts'

export interface Choices {
  ask(choices: Choice[]): Promise<string>
}

const DELAY_MS = 300

export function createChoices(root: HTMLElement): Choices {
  const group = document.createElement('div')
  group.setAttribute('role', 'group')
  group.setAttribute('aria-labelledby', 'dialogue-line')
  root.append(group)
  let pick: ((index: number) => void) | null = null
  let ready = 0
  let ids: string[] = []
  let spaceDown = false

  group.addEventListener('click', (e) => {
    const button = (e.target as Element).closest('button')
    if (!button || performance.now() < ready) return
    pick?.([...group.children].indexOf(button))
  })
  // A key held from the "Next" button must not click a choice.
  group.addEventListener('keyup', (e) => {
    if (e.key === ' ' && !spaceDown) e.preventDefault()
    if (e.key === ' ') spaceDown = false
  })
  group.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (e.repeat) e.preventDefault()
      else if (e.key === ' ') spaceDown = true
    }
    const buttons = [...group.querySelectorAll('button')]
    if (e.key.startsWith('Arrow')) {
      const step = /Down|Right/.test(e.key) ? 1 : -1
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
      buttons[(at + step + buttons.length) % buttons.length]?.focus()
      e.preventDefault()
    } else if (/^[1-9]$/.test(e.key)) {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
      if (performance.now() >= ready && +e.key <= ids.length) pick?.(+e.key - 1)
    }
  })

  return {
    ask(choices) {
      return new Promise<string>((resolve) => {
        spaceDown = false
        ids = choices.map((c) => c.id)
        group.replaceChildren(
          ...choices.map((c, i) => {
            const button = document.createElement('button')
            button.type = 'button'
            const num = document.createElement('span')
            num.className = 'choice-number'
            num.setAttribute('aria-hidden', 'true')
            num.textContent = String(i + 1)
            button.append(num, ` ${c.label}`)
            return button
          }),
        )
        ready = performance.now() + DELAY_MS
        pick = (index) => {
          pick = null
          group.replaceChildren()
          resolve(ids[index])
        }
        group.querySelector('button')?.focus()
      })
    },
  }
}
