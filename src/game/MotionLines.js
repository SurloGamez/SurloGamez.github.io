import * as Phaser from 'phaser'
import { TRUNK_WIDTH } from './layout.js'
import { ROOT_Y } from './Tree.js'

const COUNT = 26
const COLOR = 0x654638
const MARGIN = 12 // kept clear along the trunk's edges
const TRAVEL = 700 // how far they climb before starting over; the clouds hide the rest

/** Dark streaks on the trunk: its bark, blurred as it rushes up out of the skull. */
export class MotionLines {
  constructor(scene) {
    this.graphics = scene.add.graphics()
    const random = new Phaser.Math.RandomDataGenerator(['motion lines'])
    const lanes = random.shuffle(Array.from({ length: COUNT }, (_, i) => i))
    this.lines = lanes.map((lane, i) => ({
      // One lane each across the trunk, so they never pile up
      x: (lane / (COUNT - 1) - 0.5) * (TRUNK_WIDTH - MARGIN * 2),
      start: (i / COUNT) * TRAVEL,
      length: random.between(70, 190),
      width: random.pick([3, 3, 6]),
      speed: random.realInRange(0.85, 1.15),
    }))
  }

  /**
   * `amount` stretches them from nothing (0) to full length (1), `barkRise` is how
   * far the bark has moved, and `tip` is the height of the trunk, which they stay on.
   */
  draw(amount, barkRise, tip) {
    this.graphics.clear()
    if (amount <= 0) return
    this.graphics.fillStyle(COLOR)
    for (const { x, start, length, width, speed } of this.lines) {
      const head = ROOT_Y - ((start + barkRise * speed) % TRAVEL)
      const top = Math.max(head, -tip)
      const bottom = Math.min(head + length * amount, ROOT_Y)
      if (bottom > top) this.graphics.fillRect(x - width / 2, top, width, bottom - top)
    }
  }
}
