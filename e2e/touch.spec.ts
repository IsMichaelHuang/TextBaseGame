import { test, expect } from '@playwright/test'

// A touch device. The first tap must start the audio.
test.use({ hasTouch: true })

test('the first tap makes the audio context run', async ({ page }) => {
  // Headless Chromium lets audio run at once, and Safari does not. This
  // wrapper acts like Safari: the context starts suspended, and by the
  // HTML standard a touch pointerdown is no user activation, so a
  // resume() in that event does nothing.
  await page.addInitScript(() => {
    const Real = window.AudioContext
    const w = window as unknown as { made: AudioContext[] }
    w.made = []
    window.AudioContext = class extends Real {
      constructor(options?: AudioContextOptions) {
        super(options)
        w.made.push(this)
        void this.suspend()
      }
      resume() {
        const type = window.event?.type
        if (type === 'pointerdown') return new Promise<void>(() => {})
        return super.resume()
      }
    }
  })
  await page.goto('./')
  await page.getByRole('button', { name: 'Play', exact: true }).tap()
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { made: AudioContext[] }).made[0]?.state,
      ),
    )
    .toBe('running')
})
