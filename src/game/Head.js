import { art } from './art/manifest.js'
import { createPiece } from './art/pieces.js'

/**
 * The head the tree grows from. It is split so the tree can sit between the
 * back and front layers: call the constructor, add the tree, then addFront().
 */
export class Head {
  constructor(scene) {
    this.scene = scene
    createPiece(scene, 'skullInside')

    // The lid is drawn relative to the skull opening but turns around its hinge
    const { hinge } = art.skullLid
    const lid = createPiece(scene, 'skullLid')
    lid.setPosition(lid.x - hinge.x, lid.y - hinge.y)
    this.lid = scene.add.container(hinge.x, hinge.y, lid)
  }

  addFront() {
    createPiece(this.scene, 'head')
  }

  /** 0 closed, 1 open. May go past 1 to overshoot. */
  setOpen(amount) {
    this.lid.setAngle(art.skullLid.openAngle * amount)
  }
}
