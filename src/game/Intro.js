import * as Phaser from 'phaser'
import { walkingZoom } from './layout.js'

const { Back, Cubic, Linear, Quadratic, Sine } = Phaser.Math.Easing

/** The opening sequence, in seconds. Retime it here. */
const TIMELINE = {
  skullOpens: { start: 0.9, duration: 0.6, ease: Back.Out },

  // The tree grows for about a second. The trunk is in the clouds almost at once;
  // the bark streaking up it is what keeps it growing after that
  trunkShoots: { start: 1.2, duration: 0.5, ease: Quadratic.In },
  barkRushes: { start: 1.2, duration: 1.3, ease: Sine.Out },
  linesAppear: { start: 1.35, duration: 0.15, ease: Linear },
  linesFade: { start: 2.1, duration: 0.3, ease: Linear },
  cameraZoomsOut: { start: 1.25, duration: 1.15, ease: Sine.Out },

  cloudsPart: { start: 2.4, duration: 3.2, ease: Sine.InOut },
  cameraZoomsIn: { start: 2.8, duration: 3.4, ease: Cubic.InOut },
  playerAppears: { start: 5.7, duration: 0.4, ease: Back.Out },
}
const endOf = ({ start, duration }) => start + duration
const LENGTH = Math.max(...Object.values(TIMELINE).map(endOf))

const ZOOM_OUT = 1.5 // how many times wider the camera's view gets while the tree grows
const BARK_RISE = 1900 // how far the bark slides up out of the skull, in world units

/** Plays the timeline: every frame, each step is a function of the time elapsed. */
export class Intro {
  constructor({ head, tree, stands, motionLines, player }) {
    Object.assign(this, { head, tree, stands, motionLines, player })
    this.time = 0
    this.apply()
  }

  get done() {
    return this.time >= LENGTH
  }

  /** 0 clouds closed, 1 clear sky. */
  get cloudsParted() {
    return this.amount('cloudsPart')
  }

  update(seconds) {
    this.time = Math.min(LENGTH, this.time + seconds)
    this.apply()
  }

  skip() {
    this.update(LENGTH)
  }

  amount(name) {
    const { start, duration, ease } = TIMELINE[name]
    return ease(Phaser.Math.Clamp((this.time - start) / duration, 0, 1))
  }

  apply() {
    this.head.setOpen(this.amount('skullOpens'))
    const barkRise = this.amount('barkRushes') * BARK_RISE
    this.tree.setGrowth(this.amount('trunkShoots'), barkRise)
    const lines = this.amount('linesAppear') - this.amount('linesFade')
    this.motionLines.draw(lines, barkRise, this.tree.tip)
    // The branches are added at full size, out of sight behind the clouds
    const grown = this.time >= endOf(TIMELINE.trunkShoots)
    for (const stand of this.stands) stand.setVisible(grown)
    this.player.setScale(this.amount('playerAppears'))
  }

  /** Close on the head, out after the growing tree, then in to where walking starts. */
  cameraZoom(width, height) {
    const start = startingZoom(width, height)
    const widest = widestZoom(width, height)
    const zoomedOut = start * (widest / start) ** this.amount('cameraZoomsOut')
    return zoomedOut * (walkingZoom(width, height) / widest) ** this.amount('cameraZoomsIn')
  }
}

/** The head, with the bottom of the clouds just in view. */
function startingZoom(width, height) {
  return Math.min(width / 460, height / 620)
}

/** Phones walk with a wider view than the intro needs, so there it goes straight to that. */
export function widestZoom(width, height) {
  return Math.min(startingZoom(width, height) / ZOOM_OUT, walkingZoom(width, height))
}
