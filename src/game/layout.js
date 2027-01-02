// World measurements and placement. x = 0 is the middle of the trunk. y = 0 is the
// opening of the skull; the tree grows up from there, so climbing means negative y.

export const TRUNK_WIDTH = 180
export const WORLD_WIDTH = 800
export const CANVAS_WIDTH = 240
export const CANVAS_HEIGHT = 135
export const WORLD_BOTTOM = 340 // the page ends here, at the shoulders

const EXHIBIT_X = 250
const FIRST_ROW_Y = -355
const ROW_SPACING = 290
const TRUNK_ABOVE_LAST_ROW = 300
const CROWN_SPACE = 170
const TRUNK_MARGIN = 30 // keeps the player's body on the trunk

export const PLAYER_START = { x: 0, y: -45 }

/** Exhibits climb the tree in pairs: left, right, then the next row up. */
export function placeExhibit(index) {
  const side = index % 2 === 0 ? -1 : 1
  const y = FIRST_ROW_Y - Math.floor(index / 2) * ROW_SPACING
  return {
    x: side * EXHIBIT_X,
    y,
    // Where the player stands to look at it
    viewingSpot: { x: side * (TRUNK_WIDTH / 2 - TRUNK_MARGIN), y },
  }
}

export function treeHeight(exhibitCount) {
  const rows = Math.max(1, Math.ceil(exhibitCount / 2))
  return -FIRST_ROW_Y + (rows - 1) * ROW_SPACING + TRUNK_ABOVE_LAST_ROW
}

/** From the top of the leaves to the shoulders. */
export function worldHeight(exhibitCount) {
  return WORLD_BOTTOM + treeHeight(exhibitCount) + CROWN_SPACE
}

export function clampToTrunk(x, y, exhibitCount) {
  const maxX = TRUNK_WIDTH / 2 - TRUNK_MARGIN
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(PLAYER_START.y, Math.max(CROWN_SPACE - treeHeight(exhibitCount), y)),
  }
}

/** Camera zoom while walking. */
export function walkingZoom(screenWidth, screenHeight) {
  return Math.min(screenWidth / WORLD_WIDTH, screenHeight / 560, 2)
}

/**
 * How far an exhibit stretches when opened, and the camera zoom that fits it on
 * screen with the player standing beside it. Width and height are the inside of
 * the frame in world units; `cameraX` is the distance from the middle of the trunk.
 */
export const FRAME_THICKNESS = 10

export function openedLayout(screenWidth, screenHeight) {
  const zoom = Math.min(1.7, Math.max(0.8, screenWidth / 750))
  const nearEdge = EXHIBIT_X - CANVAS_WIDTH / 2
  const playerEdge = TRUNK_WIDTH / 2 - TRUNK_MARGIN - 28 // just past the player's back
  const playerStrip = (nearEdge - playerEdge) * zoom
  const border = FRAME_THICKNESS * zoom + 12

  // Sized in screen pixels first, because the text inside doesn't zoom
  const maxWidth = screenWidth - playerStrip - border
  const maxHeight = screenHeight - border * 2
  let width, height
  if (maxWidth >= 600) {
    // Clip beside text
    width = Math.min(maxWidth, 1200)
    height = Math.min(maxHeight, Math.max(440, width * 0.5))
  } else {
    // Clip above text
    width = maxWidth
    height = Math.min(maxHeight, (width * 9) / 16 + 480)
  }

  return {
    zoom,
    width: width / zoom,
    height: height / zoom,
    cameraX: playerEdge + (playerStrip + width + border) / zoom / 2,
  }
}
