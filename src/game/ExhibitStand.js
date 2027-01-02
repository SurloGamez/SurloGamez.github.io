import * as Phaser from 'phaser'
import { createPiece } from './art/pieces.js'
import { CANVAS_HEIGHT, CANVAS_WIDTH, FRAME_THICKNESS, TRUNK_WIDTH } from './layout.js'

const FRAME = 0x9c7463
const FRAME_HOVER = 0xf7d489
const PAPER = 0xfffaf0
const STRETCH_SECONDS = 0.7
const TITLE_GAP = 24 // from the paper down to the title
const TITLE_HEIGHT = 30
const BRANCH_Y = -70 // where the branch leaves the trunk, relative to the frame

/**
 * A branch with a framed canvas hanging from it. React draws the poster
 * and title on top, at `paperBounds` and `titleSpot`, so the pixel filter misses them.
 * When opened, the frame stretches away from the trunk and the poster fades,
 * leaving blank paper for React to put the clip and text on.
 */
export class ExhibitStand extends Phaser.GameObjects.Container {
  constructor(scene, exhibit, placement) {
    super(scene, placement.x, placement.y)
    this.exhibit = exhibit
    this.viewingSpot = placement.viewingSpot
    this.side = Math.sign(placement.x) // -1 left of the trunk, 1 right
    this.progress = 0 // 0 closed, 1 fully stretched

    // Attached just inside the edge of the trunk
    const branchX = this.side * (TRUNK_WIDTH / 2 - 8) - placement.x
    this.branch = scene.add.container(branchX, BRANCH_Y, createPiece(scene, 'branch'))
    this.branch.setScale(this.side, 1) // drawn for the right, mirrored for the left

    this.frame = scene.add.rectangle(0, 0, 1, 1, FRAME)
    this.paper = scene.add.rectangle(0, 0, 1, 1, PAPER)

    // Covers frame and title, so either can be clicked
    const top = -CANVAS_HEIGHT / 2 - FRAME_THICKNESS
    const bottom = CANVAS_HEIGHT / 2 + TITLE_GAP + TITLE_HEIGHT
    const hitArea = scene.add
      .zone(0, (top + bottom) / 2, CANVAS_WIDTH + FRAME_THICKNESS * 2, bottom - top)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => this.frame.setFillStyle(FRAME_HOVER))
      .on('pointerout', () => this.frame.setFillStyle(FRAME))
      .setData('exhibitId', exhibit.id) // the scene looks this up on click

    this.hanging = scene.add.container(0, 0, [this.frame, this.paper, hitArea])
    this.add([this.branch, this.hanging])
    this.stretch(0, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT })
    scene.add.existing(this)
  }

  /** Move one frame toward open or closed. `opened` is the full size to reach. */
  animate(open, opened, seconds) {
    if (!open && this.progress === 0) return
    if (open) this.frame.setFillStyle(FRAME)
    const step = (open ? 1 : -1) * (seconds / STRETCH_SECONDS)
    this.progress = Phaser.Math.Clamp(this.progress + step, 0, 1)
    this.stretch(this.stretched, opened)
  }

  /** Eased progress, shared with the camera so they move together. */
  get stretched() {
    return Phaser.Math.Easing.Cubic.InOut(this.progress)
  }

  stretch(amount, opened) {
    const width = Phaser.Math.Linear(CANVAS_WIDTH, opened.width, amount)
    const height = Phaser.Math.Linear(CANVAS_HEIGHT, opened.height, amount)
    const border = FRAME_THICKNESS * 2
    // The edge nearest the trunk stays put; everything else grows outward
    const x = (this.side * (width - CANVAS_WIDTH)) / 2

    this.frame.setPosition(x, 0).setSize(width + border, height + border)
    this.paper.setPosition(x, 0).setSize(width, height)
  }

  /** Top middle of the title, in world coordinates. */
  get titleSpot() {
    return { x: this.x + this.paper.x, y: this.y + this.paper.height / 2 + TITLE_GAP }
  }

  /** Inside of the frame, in world coordinates. */
  get paperBounds() {
    const { width, height } = this.paper
    return { x: this.x + this.paper.x - width / 2, y: this.y - height / 2, width, height }
  }
}
