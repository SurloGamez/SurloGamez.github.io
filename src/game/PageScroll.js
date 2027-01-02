/**
 * The browser's own page scrolling. An empty element gives the page its height,
 * and the camera follows window.scrollY, so wheel, touch, scrollbar and
 * Page Up / Down all behave as on any other page.
 */
export class PageScroll {
  constructor(spacer, onUserScroll) {
    this.spacer = spacer
    this.expected = window.scrollY
    this.previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual' // always start at the bottom

    this.onScroll = () => {
      const byUser = this.movedByUser
      this.expected = window.scrollY
      if (byUser) onUserScroll()
    }
    window.addEventListener('scroll', this.onScroll)
  }

  /** True once the page isn't where code last put it. */
  get movedByUser() {
    return Math.abs(window.scrollY - this.expected) > 1.5
  }

  get y() {
    return window.scrollY
  }

  setPageHeight(height) {
    this.spacer.style.height = `${height}px`
  }

  /** Scroll from code, without it counting as the visitor scrolling. */
  scrollTo(y) {
    window.scrollTo({ top: y, behavior: 'instant' })
    this.expected = window.scrollY
  }

  destroy() {
    window.removeEventListener('scroll', this.onScroll)
    window.history.scrollRestoration = this.previousRestoration
  }
}
