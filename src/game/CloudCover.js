import * as Phaser from 'phaser'
import { CLOUD_COLORS } from './art/style.js'

// In world units
const BOTTOM = -150 // the lowest wisps, just above the closed skull
const WIDTH = 560 // of an average cloud
const SWAY = 7 // how far clouds drift from side to side while they wait

const PART_DISTANCE = 0.65 // how far clouds move aside, compared to the width of the view
const STAGGER = 0.3 // how unevenly they set off: 0 moves them all together
const FADE = 0.45 // they fade over this much of the way out

/**
 * A bank of clouds that fills the sky above the head and parts to the sides. It
 * has its own canvas, above the posters and titles, with one canvas pixel per
 * block of the pixel filter, so it matches the world yet can still fade smoothly.
 */
export class CloudCover {
  constructor(canvas, images) {
    this.canvas = canvas
    this.images = images
    this.hide()
  }

  hide() {
    this.canvas.hidden = true
  }

  /**
   * Size the bank to fill a view `width` wide that reaches up to `top`, in world
   * units. `pixelSize` is the size of one block. Does nothing if that hasn't changed.
   */
  fill(width, top, pixelSize) {
    const size = [width, top, pixelSize].join()
    if (size === this.size) return
    this.size = size
    this.pixelSize = pixelSize
    this.canvas.width = Math.ceil(width / pixelSize)
    this.canvas.height = Math.ceil((BOTTOM - top) / pixelSize)
    this.left = (-this.canvas.width * pixelSize) / 2
    this.scatter()
  }

  /** `parted` is 0 for closed, 1 for clear sky. `toScreen` and `zoom` are the camera's. */
  draw(parted, seconds, toScreen, zoom) {
    const { canvas, pixelSize } = this
    canvas.hidden = parted === 1
    if (canvas.hidden) return

    // Hung from its bottom edge, so it stays put above the head as the camera zooms
    const corner = toScreen(this.left, BOTTOM - canvas.height * pixelSize)
    canvas.style.transform = `translate(${corner.x}px, ${corner.y}px) scale(${pixelSize * zoom})`

    const context = canvas.getContext('2d')
    context.clearRect(0, 0, canvas.width, canvas.height)
    for (const { picture, x, y, side, lag, phase } of this.clouds) {
      const gone = Phaser.Math.Clamp(parted * (1 + STAGGER) - lag, 0, 1)
      context.globalAlpha = Math.min(1, (1 - gone) / FADE)
      const aside = side * gone * canvas.width * PART_DISTANCE
      const sway = (Math.sin(seconds * 1.2 + phase) * SWAY) / pixelSize
      context.drawImage(picture, Math.round(x + aside + sway), y)
    }
  }

  /** Scatter enough clouds to leave no gaps, all of them above the bottom edge. */
  scatter() {
    const { width, height } = this.canvas
    const random = new Phaser.Math.RandomDataGenerator(['clouds'])
    const cloudWidth = WIDTH / this.pixelSize
    const pictures = this.images.flatMap((image) =>
      [0.85, 1.1].flatMap((size) => [1, -1].map((flip) => pixelate(image, cloudWidth * size, flip))),
    )

    const columns = Math.ceil(width / (cloudWidth * 0.2)) + 1
    const rows = Math.ceil(height / (cloudWidth * 0.11)) + 1
    this.clouds = []
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const picture = random.pick(pictures)
        const x = ((column + random.realInRange(-0.25, 0.25)) / (columns - 1)) * width
        const bottom = ((row + random.realInRange(-0.3, 0)) / (rows - 1)) * height
        this.clouds.push({
          picture,
          x: x - picture.width / 2,
          y: Math.round(bottom - picture.height),
          side: x < width / 2 ? -1 : 1,
          lag: random.frac() * STAGGER,
          phase: random.frac() * Math.PI * 2,
        })
      }
    }
    random.shuffle(this.clouds) // so they overlap in no particular order
  }
}

/** Shrink a cloud to `width` pixels, with hard edges and only the cloud colors. */
function pixelate(image, width, flip) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round((width * image.height) / image.width))
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  if (flip < 0) {
    context.translate(canvas.width, 0)
    context.scale(-1, 1)
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  if (!CLOUD_COLORS.length) return canvas

  const colors = CLOUD_COLORS.map((hex) => Phaser.Display.Color.HexStringToColor(hex))
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
  const { data } = pixels
  for (let i = 0; i < data.length; i += 4) {
    const distance = ({ red, green, blue }) =>
      (red - data[i]) ** 2 + (green - data[i + 1]) ** 2 + (blue - data[i + 2]) ** 2
    const nearest = colors.reduce((best, color) => (distance(color) < distance(best) ? color : best))
    data[i] = nearest.red
    data[i + 1] = nearest.green
    data[i + 2] = nearest.blue
    data[i + 3] = data[i + 3] < 128 ? 0 : 255
  }
  context.putImageData(pixels, 0, 0)
  return canvas
}
