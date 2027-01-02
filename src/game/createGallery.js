import * as Phaser from 'phaser'
import { GalleryScene } from './GalleryScene.js'
import { retroRenderNodes } from './RetroFilter.js'

/**
 * The only bridge between React and Phaser. `spacer` is the empty element whose
 * height makes the page scroll; `cloudCanvas` is where the intro's clouds are drawn.
 * Callbacks:
 *   onIntroEnd()          the opening sequence finished or was skipped
 *   onOpen(id)            the exhibit's frame has finished stretching open
 *   onLeave()             the player wants to walk away; fade out, then closeExhibit()
 *   onFrameMove(rect)     where the open frame's paper is on screen, every frame
 *   onOverlayMove(places) where each exhibit's poster and title go on screen, every frame
 *   onStartVisible(bool)  the bottom of the page came into or went out of view
 */
export function createGallery({ parent, spacer, cloudCanvas, exhibits, ...callbacks }) {
  const scene = new GalleryScene({ spacer, cloudCanvas, exhibits, ...callbacks })
  const game = new Phaser.Game({
    parent,
    backgroundColor: '#a8d5e2',
    scale: { mode: Phaser.Scale.RESIZE },
    banner: false,
    audio: { noAudio: true },
    // Leave wheel, swipes and middle-click to the browser, so the page scrolls normally
    input: { touch: false, mouse: { preventDefaultWheel: false, preventDefaultDown: false } },
    render: { antialiasGL: false, renderNodes: retroRenderNodes },
    scene,
  })

  return {
    skipIntro: () => scene.skipIntro(),
    walkToExhibit: (id) => scene.walkToExhibit(id),
    closeExhibit: () => scene.closeExhibit(),
    destroy: () => game.destroy(true),
  }
}
