import * as Phaser from 'phaser'
import { TRUNK_WIDTH } from '../layout.js'

// Placeholder drawings, one per piece in manifest.js. Coordinates match each
// piece's (0, 0). Delete a sketch once its real artwork is in.

// Flat pastel shapes: no outlines, and at most one darker shade each.
// Every color here is also in PALETTE in style.js.
const SKIN = 0xf8dccb
const SKIN_DARK = 0xdba795
const SCALP = 0xedbfae
const INSIDE = 0xc98390
const BARK = 0xcfa98e
const BARK_DARK = 0xba9078

const HEAD_SCALE = 0.72
const TRUNK_SHADE = 33 // width of the shaded side of the trunk

/** A smooth curve through a list of [x, y] points. */
function curve(points, scale = 1) {
  const flat = points.flat().map((n) => n * scale)
  return new Phaser.Curves.Spline(flat).getPoints(points.length * 8)
}

function shape(g, points, fill) {
  g.fillStyle(fill).fillPoints(points, true)
}

// Side profile facing right, from the forehead round to the back of the skull
const PROFILE = [
  [150, 0], [160, 45], [170, 82], [157, 110], [180, 150], [205, 186], [190, 202],
  [165, 208], [180, 226], [162, 242], [176, 260], [157, 282], [166, 312], [140, 342],
  [95, 352], [62, 366], [60, 410], [130, 445], [290, 480], [-290, 480], [-150, 445],
  [-112, 400], [-112, 340], [-140, 280], [-180, 190], [-190, 90], [-165, 0],
]
// Front rim of the opening, from the back of the skull to the forehead
const RIM = [[-165, 0], [-90, 19], [-5, 26], [85, 19], [150, 0]]
const DOME = [[150, 0], [138, -66], [88, -124], [0, -150], [-85, -134], [-148, -74], [-165, 0]]

export const sketches = {
  skullInside(g) {
    g.fillStyle(INSIDE).fillEllipse(-7 * HEAD_SCALE, 0, 315 * HEAD_SCALE, 52 * HEAD_SCALE)
  },

  skullLid(g) {
    shape(g, [...curve(DOME, HEAD_SCALE), ...curve(RIM, HEAD_SCALE)], SCALP)
  },

  head(g) {
    shape(g, [...curve(PROFILE, HEAD_SCALE), ...curve(RIM, HEAD_SCALE)], SKIN)
    const line = (points) => g.lineStyle(5, SKIN_DARK).strokePoints(curve(points, HEAD_SCALE))
    line([[88, 84], [112, 74], [142, 82]]) // brow
    line([[96, 116], [116, 126], [140, 118]]) // closed eye
    line([[162, 242], [142, 244], [124, 238]]) // mouth
    line([[-22, 120], [-52, 112], [-62, 146], [-42, 186], [-22, 180]]) // ear
  },

  // A rounded end, shaded like the trunk below it
  crown(g) {
    const half = TRUNK_WIDTH / 2
    const end = (from) =>
      Array.from({ length: 33 }, (_, i) => {
        const x = from + ((half - from) * i) / 32
        return { x, y: -44 * Math.sqrt(1 - (x / half) ** 2) }
      })
    const fill = (from, color) =>
      shape(g, [{ x: from, y: 2 }, ...end(from), { x: half, y: 2 }], color)
    fill(-half, BARK)
    fill(half - TRUNK_SHADE, BARK_DARK)
  },

  branch(g) {
    g.fillStyle(BARK_DARK).fillRect(98, -18, 4, 28).fillRect(278, -46, 4, 56) // ropes
    const top = curve([[0, -14], [60, -30], [180, -46], [335, -56]])
    const middle = curve([[335, -53], [180, -36], [60, -16], [0, 8]])
    const bottom = curve([[335, -51], [180, -30], [60, -8], [0, 22]])
    shape(g, [...top, ...bottom], BARK_DARK)
    shape(g, [...top, ...middle], BARK)
  },

  // Becomes a repeating 360 x 480 texture, twice the size it's shown at
  trunk(g) {
    g.fillStyle(BARK).fillRect(0, 0, 360, 480)
    g.fillStyle(BARK_DARK).fillRect(360 - TRUNK_SHADE * 2, 0, TRUNK_SHADE * 2, 480)
  },
}

/** Clouds are drawn outside Phaser, so this one is an ordinary canvas. */
export function sketchCloud() {
  const canvas = document.createElement('canvas')
  canvas.width = 400
  canvas.height = 170
  const context = canvas.getContext('2d')
  for (const [color, lift] of [['#cdd7ea', 0], ['#ffffff', 14]]) {
    context.fillStyle = color
    for (const [x, y, radius] of [[75, 110, 45], [150, 85, 65], [240, 90, 70], [325, 110, 45]]) {
      context.beginPath()
      context.arc(x, y - lift, radius, 0, Math.PI * 2)
      context.fill()
    }
  }
  return canvas
}
