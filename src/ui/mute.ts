import type { Sound } from '../audio/sound.ts'

/** A button like the Motion button. It is pressed when sound is on. */
export function createMuteButton(root: HTMLElement, sound: Sound): void {
  const button = document.createElement('button')
  button.id = 'sound'
  button.type = 'button'
  button.textContent = 'Sound'
  const show = () =>
    button.setAttribute('aria-pressed', String(!sound.muted))
  button.addEventListener('click', () => {
    sound.muted = !sound.muted
    show()
  })
  show()
  root.append(button)
}
