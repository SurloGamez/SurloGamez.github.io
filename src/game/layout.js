// World measurements and placement. x = 0 is the middle of the road, y grows downward.

export const ROAD_WIDTH = 180
export const WORLD_WIDTH = 800
export const CANVAS_WIDTH = 240
export const CANVAS_HEIGHT = 135

const EXHIBIT_X = 250
const FIRST_ROW_Y = 240
const ROW_SPACING = 290
const END_PADDING = 220
const ROAD_MARGIN = 30 // keeps the player's body on the road

export const PLAYER_START = { x: 0, y: 90 }

export function placeExhibit(index) {
  const side = index % 2 === 0 ? -1 : 1
  const y = FIRST_ROW_Y + Math.floor(index / 2) * ROW_SPACING
  return {
    x: side * EXHIBIT_X,
    y,
    // Where the player stands to look at it
    viewingSpot: { x: side * (ROAD_WIDTH / 2 - ROAD_MARGIN), y },
  }
}

export function worldHeight(exhibitCount) {
  const rows = Math.max(1, Math.ceil(exhibitCount / 2))
  return FIRST_ROW_Y + (rows - 1) * ROW_SPACING + END_PADDING
}

export function clampToRoad(x, y, height) {
  const maxX = ROAD_WIDTH / 2 - ROAD_MARGIN
  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(height - ROAD_MARGIN, Math.max(ROAD_MARGIN, y)),
  }
}
