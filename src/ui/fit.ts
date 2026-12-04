const STEP = 4 // percent
const MIN = 50 // percent; the CSS has its own floor for the font size

/** Shrinks the text of `box` until the page needs no scroll. */
export function keepFit(box: HTMLElement): void {
  const page = document.documentElement
  const fit = () => {
    for (let size = 100; size >= MIN; size -= STEP) {
      box.style.setProperty('--fit', String(size / 100))
      if (page.scrollHeight <= page.clientHeight) return
    }
    // Small text that still scrolls is worse than easy text that scrolls.
    box.style.setProperty('--fit', '1')
  }
  // The typed letters never change the size: the full line has its space.
  const typing = (r: MutationRecord) =>
    r.target instanceof Element && r.target.matches('.typed, .untyped')
  new MutationObserver((records) => {
    if (!records.every(typing)) fit()
  }).observe(box, {
    attributeFilter: ['hidden'],
    childList: true,
    subtree: true,
  })
  window.addEventListener('resize', fit)
  // jsdom has no document.fonts. A late font changes the text size.
  document.fonts?.addEventListener('loadingdone', fit)
}
