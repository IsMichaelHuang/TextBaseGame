export interface Motion {
  on: boolean
  toggle(): void
  onChange(listener: (on: boolean) => void): void
}

/** Motion follows the system setting until the player uses the button. */
export function createMotion(): Motion {
  const query =
    typeof matchMedia === 'function'
      ? matchMedia('(prefers-reduced-motion: reduce)')
      : null
  const listeners: ((on: boolean) => void)[] = []
  let on = !query?.matches
  let chosen = false
  const set = (value: boolean) => {
    on = value
    listeners.forEach((listener) => listener(on))
  }
  query?.addEventListener('change', (e) => {
    if (!chosen) set(!e.matches)
  })
  return {
    get on() {
      return on
    },
    toggle() {
      chosen = true
      set(!on)
    },
    onChange: (listener) => void listeners.push(listener),
  }
}
