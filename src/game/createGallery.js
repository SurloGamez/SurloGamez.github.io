import * as Phaser from 'phaser'
import { GalleryScene } from './GalleryScene.js'

/**
 * The only bridge between React and Phaser.
 * `onOpen(id)` fires once the player has arrived and the camera has zoomed in.
 * `onStartVisible(bool)` fires when the top of the road scrolls in or out of view.
 */
export function createGallery({ parent, exhibits, onOpen, onStartVisible }) {
  const scene = new GalleryScene({ exhibits, onOpen, onStartVisible })
  const game = new Phaser.Game({
    parent,
    backgroundColor: '#4d7552',
    scale: { mode: Phaser.Scale.RESIZE },
    banner: false,
    audio: { noAudio: true },
    // Turn on once you have pixel art: pixelArt: true,
    scene,
  })

  return {
    walkToExhibit: (id) => scene.walkToExhibit(id),
    closeExhibit: () => scene.closeExhibit(),
    destroy: () => game.destroy(true),
  }
}
