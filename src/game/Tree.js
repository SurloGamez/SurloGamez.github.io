import { createPiece, trunkTexture } from './art/pieces.js'
import { TRUNK_WIDTH } from './layout.js'

export const ROOT_Y = 12 // starts just inside the skull

/** The trunk and its crown. The branches are the exhibits, in ExhibitStand.js. */
export class Tree {
  constructor(scene, height) {
    this.height = height

    const key = trunkTexture(scene)
    this.barkScale = TRUNK_WIDTH / scene.textures.getFrame(key).width
    this.trunk = scene.add
      .tileSprite(0, ROOT_Y, TRUNK_WIDTH, 1, key)
      .setOrigin(0.5, 1)
      .setTileScale(this.barkScale)
    this.tip = 0
    this.crown = scene.add.container(0, 0, createPiece(scene, 'crown'))
  }

  /** 0 still a seed, 1 fully grown. `barkRise` is how far the bark has slid up the trunk. */
  setGrowth(amount, barkRise = 0) {
    const tip = this.height * amount
    const length = tip + ROOT_Y
    this.tip = tip
    this.trunk.setVisible(amount > 0).setSize(TRUNK_WIDTH, Math.max(1, length))
    // Counting from the bottom, so the bark doesn't move with the tip
    this.trunk.tilePositionY = (barkRise - length) / this.barkScale

    // Rises out of the skull, rather than popping up
    this.crown.setPosition(0, -tip).setScale(1, Math.min(1, amount * 12))
  }
}
