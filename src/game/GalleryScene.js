import * as Phaser from 'phaser'
import { ExhibitStand } from './ExhibitStand.js'
import { Player } from './Player.js'
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PLAYER_START,
  ROAD_WIDTH,
  WORLD_WIDTH,
  clampToRoad,
  placeExhibit,
  worldHeight,
} from './layout.js'

const CAMERA_SPEED = 6
const MIN_VIEW_HEIGHT = 560 // world units that should stay visible vertically
const MAX_ZOOM = 2
const START_AREA = 40 // how far the view can scroll before the start counts as left

/**
 * Modes:
 *   walking  the player can move; the camera follows
 *   zooming  the player reached an exhibit; the camera moves in on it
 *   viewing  React is showing the exhibit; waits for closeExhibit()
 */
export class GalleryScene extends Phaser.Scene {
  constructor({ exhibits, onOpen, onStartVisible }) {
    super('gallery')
    this.exhibits = exhibits
    this.onOpen = onOpen
    this.onStartVisible = onStartVisible
    this.startVisible = true
    this.mode = 'walking'
    this.destination = null // { x, y, stand? }
    this.activeStand = null
    this.ready = false
  }

  preload() {
    for (const { id, poster } of this.exhibits) {
      if (poster) this.load.image(id, poster)
    }
  }

  create() {
    this.height = worldHeight(this.exhibits.length)
    this.snapCamera = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Drawn well past both ends, so tall screens never show where it stops
    const roadLength = this.height + 4000
    this.add.rectangle(0, this.height / 2, ROAD_WIDTH + 12, roadLength, 0xa98a5b)
    this.add.rectangle(0, this.height / 2, ROAD_WIDTH, roadLength, 0xd2b582)

    this.stands = this.exhibits.map((exhibit, index) => {
      const stand = new ExhibitStand(this, exhibit, placeExhibit(index))
      return stand.on('select', () => this.walkToExhibit(exhibit.id))
    })
    this.player = new Player(this, PLAYER_START.x, PLAYER_START.y)

    // No key capture, so the exhibit view keeps normal keyboard behaviour
    this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D', false)
    this.input.on('pointerdown', (pointer, hit) => {
      if (hit.length === 0) this.walkTo(pointer.worldX, pointer.worldY)
    })
    this.input.on('wheel', (_pointer, _hit, _dx, dy) => {
      const from = this.destination ?? this.player
      this.walkTo(from.x, from.y + dy)
    })

    // Otherwise a key held while switching tabs stays "down"
    const releaseKeys = () => this.input.keyboard.resetKeys()
    this.game.events.on('blur', releaseKeys)
    this.events.once('shutdown', () => this.game.events.off('blur', releaseKeys))

    this.view = null // set on the first frame that has a real screen size
    this.moveCamera(0)
    this.ready = true
  }

  walkTo(x, y) {
    if (this.mode === 'walking') this.destination = clampToRoad(x, y, this.height)
  }

  walkToExhibit(id) {
    if (!this.ready || this.mode !== 'walking') return
    const stand = this.stands.find((s) => s.exhibit.id === id)
    if (stand) this.destination = { ...stand.viewingSpot, stand }
  }

  closeExhibit() {
    this.mode = 'walking'
    this.activeStand = null
  }

  update(_time, delta) {
    const seconds = Math.min(delta, 50) / 1000
    if (this.mode === 'walking') this.movePlayer(seconds)
    this.moveCamera(seconds)
  }

  movePlayer(seconds) {
    const { UP, DOWN, LEFT, RIGHT, W, A, S, D } = this.keys
    const dx = (RIGHT.isDown || D.isDown) - (LEFT.isDown || A.isDown)
    const dy = (DOWN.isDown || S.isDown) - (UP.isDown || W.isDown)

    if (dx || dy) {
      this.destination = null // keys take over from click-to-walk
      this.player.walk(dx, dy, seconds)
      const { x, y } = clampToRoad(this.player.x, this.player.y, this.height)
      this.player.setPosition(x, y)
    } else if (!this.destination) {
      this.player.setMotion(0, 0)
    } else if (this.player.walkToward(this.destination, seconds)) {
      const { stand } = this.destination
      this.destination = null
      if (stand) {
        this.player.facing = stand.x < 0 ? 'left' : 'right'
        this.activeStand = stand
        this.mode = 'zooming'
      }
    }
  }

  /** Where the camera wants to be right now, for the current screen size. */
  cameraTarget() {
    const { width, height } = this.scale
    if (this.activeStand) {
      return {
        x: this.activeStand.x,
        y: this.activeStand.y,
        zoom: Math.min(width / (CANVAS_WIDTH * 1.3), height / (CANVAS_HEIGHT * 1.5)),
      }
    }
    const zoom = Math.min(width / WORLD_WIDTH, height / MIN_VIEW_HEIGHT, MAX_ZOOM)
    const half = height / zoom / 2
    const y =
      half * 2 >= this.height
        ? this.height / 2
        : Math.min(this.height - half, Math.max(half, this.player.y))
    return { x: 0, y, zoom }
  }

  moveCamera(seconds) {
    // A page opened in a hidden tab or pane can briefly be 0 x 0
    if (!this.scale.width || !this.scale.height) return

    const target = this.cameraTarget()
    this.view ??= { ...target }
    const t = this.snapCamera ? 1 : 1 - Math.exp(-CAMERA_SPEED * seconds)
    for (const key of ['x', 'y', 'zoom']) {
      this.view[key] += (target[key] - this.view[key]) * t
    }
    this.cameras.main.setZoom(this.view.zoom).centerOn(this.view.x, this.view.y)

    const startVisible = this.view.y - this.scale.height / this.view.zoom / 2 < START_AREA
    if (startVisible !== this.startVisible) {
      this.startVisible = startVisible
      this.onStartVisible(startVisible)
    }

    if (this.mode === 'zooming' && Math.abs(this.view.zoom / target.zoom - 1) < 0.03) {
      this.mode = 'viewing'
      this.onOpen(this.activeStand.exhibit.id)
    }
  }
}
