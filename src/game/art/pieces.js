import { art } from './manifest.js'
import { sketchCloud, sketches } from './sketches.js'

const textureKey = (name) => `art-${name}`

/** Queue every real image named in the manifest. Call from a scene's preload. */
export function loadArt(scene) {
  for (const [name, { image }] of Object.entries(art)) {
    if (image) scene.load.image(textureKey(name), image)
  }
}

/** The artwork for a piece, or its sketch while there is none (or it fails to load). */
export function createPiece(scene, name) {
  const key = textureKey(name)
  if (scene.textures.exists(key)) {
    const { x, y, width, height } = art[name].box
    return scene.add.image(x, y, key).setOrigin(0).setDisplaySize(width, height)
  }
  const graphics = scene.add.graphics()
  sketches[name](graphics)
  return graphics
}

/** Key of the repeating bark texture, painted from the sketch if there's no artwork. */
export function trunkTexture(scene) {
  const key = textureKey('trunk')
  if (!scene.textures.exists(key)) {
    const graphics = scene.make.graphics()
    sketches.trunk(graphics)
    graphics.generateTexture(key, 360, 480)
    graphics.destroy()
  }
  return key
}

/** The cloud pictures, or one plain puff if there are none. */
export function cloudImages(scene) {
  const keys = ['cloud1', 'cloud2'].map(textureKey).filter((key) => scene.textures.exists(key))
  if (keys.length) return keys.map((key) => scene.textures.get(key).getSourceImage())
  return [sketchCloud()]
}
