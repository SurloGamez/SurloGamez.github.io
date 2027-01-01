import * as Phaser from 'phaser'

const SPEED = 280 // world units per second

/**
 * Placeholder cube. To use real art, replace the shapes in the constructor
 * with a sprite and play walk / idle animations from `setMotion`.
 */
export class Player extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y)
    this.facing = 'down'

    const shadow = scene.add.ellipse(0, 19, 44, 14, 0x000000, 0.25)
    this.cube = scene.add.container(0, 0, [
      scene.add.rectangle(0, -12, 36, 16, 0xff9b7a), // top face
      scene.add.rectangle(0, 7, 36, 22, 0xe0583b), // front face
    ])
    this.add([shadow, this.cube])
    scene.add.existing(this)
  }

  /** Step along a direction. */
  walk(dx, dy, seconds) {
    const length = Math.hypot(dx, dy)
    const step = SPEED * seconds
    this.setMotion(dx, dy)
    this.setPosition(this.x + (dx / length) * step, this.y + (dy / length) * step)
  }

  /** Step toward a point. Returns true once there. */
  walkToward(target, seconds) {
    const dx = target.x - this.x
    const dy = target.y - this.y
    if (Math.hypot(dx, dy) <= SPEED * seconds) {
      this.setPosition(target.x, target.y)
      this.setMotion(0, 0)
      return true
    }
    this.walk(dx, dy, seconds)
    return false
  }

  /** The one place that reacts to movement: drive sprite animations from here. */
  setMotion(dx, dy) {
    const moving = dx !== 0 || dy !== 0
    if (moving) {
      if (Math.abs(dx) > Math.abs(dy)) this.facing = dx < 0 ? 'left' : 'right'
      else this.facing = dy < 0 ? 'up' : 'down'
    }
    this.cube.y = moving ? -Math.abs(Math.sin(this.scene.time.now / 90)) * 5 : 0
  }
}
