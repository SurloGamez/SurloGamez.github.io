/** Size of the world's pixels, in world units. They scale with the camera, like a sprite's. 0 turns pixelation off. */
export const PIXEL_SIZE = 3

/**
 * The only colors the world may use; everything Phaser draws snaps to the nearest
 * one. Add, remove or swap colors freely. Leave the list empty for full color.
 */
export const PALETTE = [
  // Ink, wood and paper
  '#4a3540', '#654638', '#9c7463', '#ba9078', '#cfa98e', '#f3e6d3', '#fffaf0',
  // Sky
  '#8ab7c8', '#a8d5e2', '#d3ecf1',
  // Skin and skull
  '#f8dccb', '#edbfae', '#dba795', '#c98390',
  // Reds and pinks
  '#e87f78', '#f59c90', '#ffc9bb', '#f7b9c9',
  // Greens
  '#8fc1a0', '#b8dcc0',
  // Lilac and butter
  '#a48fc7', '#cdb9e6', '#f7d489', '#fdeebb',
]

/** The intro's clouds have their own colors, light to dark. Leave empty for full color. */
export const CLOUD_COLORS = ['#ffffff', '#f6f3fb', '#e6e7f5', '#d6deef', '#c3d1e6']
