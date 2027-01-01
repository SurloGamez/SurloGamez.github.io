import * as Phaser from 'phaser'
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './layout.js'

const FRAME = 0x6b4426
const FRAME_HOVER = 0xf2b84b

/** A framed canvas with a title plaque. Emits 'select' when clicked. */
export class ExhibitStand extends Phaser.GameObjects.Container {
  constructor(scene, exhibit, placement) {
    super(scene, placement.x, placement.y)
    this.exhibit = exhibit
    this.viewingSpot = placement.viewingSpot

    const shadow = scene.add.rectangle(4, 8, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20, 0x000000, 0.2)
    const frame = scene.add.rectangle(0, 0, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20, FRAME)
    const canvas = scene.textures.exists(exhibit.id)
      ? scene.add.image(0, 0, exhibit.id).setDisplaySize(CANVAS_WIDTH, CANVAS_HEIGHT)
      : scene.add.rectangle(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 0xf7f3e8)
    const title = scene.add
      .text(0, CANVAS_HEIGHT / 2 + 24, exhibit.title, {
        fontFamily: '"Trebuchet MS", Verdana, sans-serif',
        fontSize: '20px',
        color: '#fff8e7',
        align: 'center',
        wordWrap: { width: CANVAS_WIDTH },
      })
      .setOrigin(0.5, 0)
      .setResolution(2)

    // Covers frame and plaque, so either can be clicked
    const top = -CANVAS_HEIGHT / 2 - 10
    const bottom = title.y + title.height
    const hitArea = scene.add
      .zone(0, (top + bottom) / 2, CANVAS_WIDTH + 20, bottom - top)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => frame.setFillStyle(FRAME_HOVER))
      .on('pointerout', () => frame.setFillStyle(FRAME))
      .on('pointerdown', () => this.emit('select'))

    this.add([shadow, frame, canvas, title, hitArea])
    scene.add.existing(this)
  }
}
