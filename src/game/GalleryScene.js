import * as Phaser from 'phaser'
import { cloudImages, loadArt } from './art/pieces.js'
import { PALETTE, PIXEL_SIZE } from './art/style.js'
import { CloudCover } from './CloudCover.js'
import { ExhibitStand } from './ExhibitStand.js'
import { Head } from './Head.js'
import { Intro, widestZoom } from './Intro.js'
import { MotionLines } from './MotionLines.js'
import { PageScroll } from './PageScroll.js'
import { Player } from './Player.js'
import { RetroFilter } from './RetroFilter.js'
import { Tree } from './Tree.js'
import {
  PLAYER_START,
  WORLD_BOTTOM,
  clampToTrunk,
  openedLayout,
  placeExhibit,
  treeHeight,
  walkingZoom,
  worldHeight,
} from './layout.js'

const LOOK_SECONDS = 0.3 // pause between turning to an exhibit and zooming in
const GLIDE_SPEED = 6 // how quickly the page scrolls itself to keep up
const OFFSCREEN = 30 // how far past the screen edge the player is fully hidden
const SCROLL_AWAY = 120 // pixels of scrolling that mean "never mind this exhibit"
const START_AREA = 60 // how far the page can scroll before the start counts as left

/**
 * Modes:
 *   intro    the opening sequence plays; any input skips it
 *   walking  the page scrolls and the player walks
 *   looking  the player reached an exhibit and has turned to it
 *   opening  the exhibit's frame stretches as the camera moves in
 *   viewing  React is showing the clip and text on the frame. Moving on calls
 *            onLeave, and React answers with closeExhibit() once they've faded out
 *
 * The camera's place in the world comes from the page's scroll position, except
 * during the intro and while an exhibit is open.
 */
export class GalleryScene extends Phaser.Scene {
  constructor({
    exhibits,
    spacer,
    cloudCanvas,
    onIntroEnd,
    onOpen,
    onLeave,
    onFrameMove,
    onOverlayMove,
    onStartVisible,
  }) {
    super('gallery')
    this.exhibits = exhibits
    this.spacer = spacer
    this.cloudCanvas = cloudCanvas
    this.onIntroEnd = onIntroEnd
    this.onOpen = onOpen
    this.onLeave = onLeave
    this.onFrameMove = onFrameMove
    this.onOverlayMove = onOverlayMove
    this.onStartVisible = onStartVisible
    this.startVisible = true
    this.mode = 'intro'
    this.destination = null // { x, y, stand? }
    this.activeStand = null // the exhibit being looked at
    this.cameraStand = null // the exhibit the camera is at, or still backing away from
    this.glideTo = null // returns the world y the page should scroll itself to
    this.screen = null // { width, height, zoom } the page was last laid out for
    this.ready = false
  }

  preload() {
    loadArt(this)
  }

  create() {
    const count = this.exhibits.length
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Created back to front
    const head = new Head(this)
    const tree = new Tree(this, treeHeight(count))
    const motionLines = new MotionLines(this)
    this.stands = this.exhibits.map(
      (exhibit, index) => new ExhibitStand(this, exhibit, placeExhibit(index)),
    )
    head.addFront()
    this.player = new Player(this, PLAYER_START.x, PLAYER_START.y)

    this.clouds = new CloudCover(this.cloudCanvas, cloudImages(this))
    this.intro = new Intro({ head, tree, stands: this.stands, motionLines, player: this.player })
    this.scroll = new PageScroll(this.spacer, () => this.onUserScroll())
    this.game.events.once('destroy', () => this.scroll.destroy())
    this.listenForInput()
    // Covers everything Phaser draws. Posters, titles and open exhibits are React's, so they stay sharp
    const camera = this.cameras.main
    camera.setBackgroundColor(this.game.config.backgroundColor.rgba) // so the sky is filtered too
    if (camera.filters && (PIXEL_SIZE || PALETTE.length)) {
      this.retro = camera.filters.internal.add(new RetroFilter(camera))
    }
    this.ready = true
    if (this.reducedMotion) this.skipIntro()
  }

  // --- Input -------------------------------------------------------------

  listenForInput() {
    this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D', false)
    this.input.keyboard.addCapture('UP,DOWN') // they walk, rather than scroll the page
    this.input.keyboard.on('keydown', () => this.skipIntro())

    // Taps arrive here too: browsers turn a tap, but not a swipe, into a mouse press
    this.input.on('pointerdown', (pointer, hit) => {
      if (!pointer.leftButtonDown()) return
      if (this.mode === 'intro') return this.skipIntro()
      const exhibitId = hit[0]?.getData('exhibitId')
      if (exhibitId) this.walkToExhibit(exhibitId)
      else this.walkTo(pointer.worldX, pointer.worldY)
    })

    // Otherwise a key held while switching tabs stays "down"
    const releaseKeys = () => this.input.keyboard.resetKeys()
    this.game.events.on('blur', releaseKeys)
  }

  heldDirection() {
    const { UP, DOWN, LEFT, RIGHT, W, A, S, D } = this.keys
    return {
      dx: (RIGHT.isDown || D.isDown) - (LEFT.isDown || A.isDown),
      dy: (DOWN.isDown || S.isDown) - (UP.isDown || W.isDown),
    }
  }

  /** Scrolling sends the player to the height the camera is now at. */
  onUserScroll() {
    if (this.mode === 'intro') this.skipIntro()
    this.glideTo = null
    if (!this.screen) return

    // A flick of leftover momentum shouldn't cancel a visit to an exhibit
    const visiting = this.activeStand || this.destination?.stand
    if (visiting && Math.abs(this.scroll.y - this.visitScroll) < SCROLL_AWAY) return
    this.walkTo(this.player.x, this.pageY)
  }

  // --- Commands ----------------------------------------------------------

  skipIntro() {
    if (this.mode !== 'intro' || !this.ready) return
    this.intro.skip()
    this.endIntro()
  }

  endIntro() {
    this.mode = 'walking'
    this.clouds.hide()
    this.onIntroEnd()
  }

  walkTo(x, y) {
    this.setDestination(clampToTrunk(x, y, this.exhibits.length))
  }

  walkToExhibit(id) {
    if (!this.ready || !this.screen) return
    this.skipIntro()
    const stand = this.stands.find((s) => s.exhibit.id === id)
    if (!stand || stand === this.activeStand) return

    // Chosen from the keyboard list, it may be somewhere else on the page
    const offPage = Math.abs(stand.y - this.pageY) > this.screen.height / this.screen.zoom / 2 - 60
    this.glideTo = offPage ? () => stand.y : null
    this.visitScroll = this.scroll.y
    this.setDestination({ ...stand.viewingSpot, stand })
  }

  setDestination(destination) {
    if (this.mode === 'looking' || this.mode === 'opening') return
    this.destination = destination
    if (this.mode === 'viewing') this.onLeave() // sets off once the exhibit has closed
  }

  closeExhibit() {
    this.mode = 'walking'
    this.activeStand = null
  }

  // --- Game loop ---------------------------------------------------------

  update(_time, delta) {
    // A page opened in a hidden tab or pane can briefly be 0 x 0
    if (!this.scale.width || !this.scale.height) return
    const seconds = Math.min(delta, 50) / 1000
    this.layOutPage()

    const { dx, dy } = this.heldDirection()
    if (this.mode === 'intro') {
      this.intro.update(seconds)
      if (this.intro.done) this.endIntro()
    } else if (this.mode === 'walking') {
      this.movePlayer(dx, dy, seconds)
    } else if (this.mode === 'looking') {
      this.lookTime -= seconds
      if (this.lookTime <= 0) this.mode = 'opening'
    } else if (this.mode === 'viewing' && (dx || dy)) {
      this.onLeave()
    }

    this.glidePage(seconds)
    this.alignPointer()
    this.moveFrames(seconds)
    this.moveCamera()
  }

  movePlayer(dx, dy, seconds) {
    if (dx || dy) {
      this.destination = null // keys take over from scrolling and clicking
      this.glideTo = () => this.player.y
      this.player.walk(dx, dy, seconds)
      const { x, y } = clampToTrunk(this.player.x, this.player.y, this.exhibits.length)
      this.player.setPosition(x, y)
      return
    }
    if (!this.destination) {
      this.player.setMotion(0, 0)
      return
    }

    const { stand } = this.destination
    if (stand) this.skipOffscreenWalk()
    if (!this.player.walkToward(this.destination, seconds)) return
    this.destination = null
    if (stand) this.lookAt(stand)
  }

  /** On the way to an exhibit, an unseen player jumps to just past the screen edge. */
  skipOffscreenWalk() {
    const edge = this.screen.height / this.screen.zoom / 2 + OFFSCREEN
    this.player.y = Phaser.Math.Clamp(this.player.y, this.pageY - edge, this.pageY + edge)
  }

  lookAt(stand) {
    this.player.face(stand.side < 0 ? 'left' : 'right')
    this.activeStand = stand
    this.cameraStand = stand
    this.mode = 'looking'
    this.lookTime = LOOK_SECONDS
    // The stretched frame covers its neighbours, but never the player
    this.children.bringToTop(stand)
    this.children.bringToTop(this.player)
  }

  // --- Page and camera ---------------------------------------------------

  /** World y at the middle of the screen for the current scroll position. */
  get pageY() {
    const { height, zoom, pageHeight } = this.screen
    return WORLD_BOTTOM - (pageHeight - this.scroll.y - height / 2) / zoom
  }

  scrollPageTo(worldY) {
    const { height, zoom, pageHeight } = this.screen
    this.scroll.scrollTo(pageHeight - height / 2 - (WORLD_BOTTOM - worldY) * zoom)
  }

  /** Give the page its height, and keep the same spot in view when the zoom changes. */
  layOutPage() {
    const { width, height } = this.scale
    const old = this.screen
    if (old?.width === width && old.height === height) return

    const zoom = walkingZoom(width, height)
    const pageHeight = Math.max(height, worldHeight(this.exhibits.length) * zoom)
    const worldY = old ? this.pageY : WORLD_BOTTOM
    this.scroll.setPageHeight(pageHeight)
    this.screen = { width, height, zoom, pageHeight }
    // Phones resize the page as their toolbar hides; leave that scroll alone
    if (old?.zoom !== zoom) this.scrollPageTo(worldY)
  }

  glidePage(seconds) {
    if (this.scroll.movedByUser) this.glideTo = null // the visitor's scrolling always wins
    if (!this.glideTo) {
      this.glideY = null
      return
    }
    // Kept as a fraction here, because browsers round the scroll position
    this.glideY ??= this.pageY
    const halfScreen = this.screen.height / this.screen.zoom / 2
    const highest = WORLD_BOTTOM - this.screen.pageHeight / this.screen.zoom + halfScreen
    const target = Phaser.Math.Clamp(this.glideTo(), highest, WORLD_BOTTOM - halfScreen)
    const t = this.reducedMotion ? 1 : 1 - Math.exp(-GLIDE_SPEED * seconds)
    this.glideY += (target - this.glideY) * t
    this.scrollPageTo(this.glideY)
    if (this.destination?.stand) this.visitScroll = this.scroll.y

    const { dx, dy } = this.heldDirection()
    if (!dx && !dy && Math.abs(target - this.glideY) < 0.5) this.glideTo = null
  }

  /** Keep clicks accurate right after scrolling; Phaser only re-measures now and then. */
  alignPointer() {
    if (this.alignedScroll === this.scroll.y) return
    this.alignedScroll = this.scroll.y
    this.scale.updateBounds()
  }

  moveCamera() {
    const { width, height, zoom } = this.screen
    if (this.mode === 'intro') {
      const introZoom = this.intro.cameraZoom(width, height)
      this.view = { x: 0, y: WORLD_BOTTOM - height / introZoom / 2, zoom: introZoom }
      this.drawClouds()
    } else {
      this.view = { x: 0, y: this.pageY, zoom }
      if (this.cameraStand) this.leanToward(this.cameraStand)
    }
    this.roundCamera()
    this.cameras.main.setZoom(this.view.zoom).centerOn(this.view.x, this.view.y)
    if (this.retro) this.alignBlocks()
    this.reportOverlay()
    if (this.activeStand) this.reportFrame()

    const startVisible = !this.activeStand && this.view.y + height / this.view.zoom / 2 > WORLD_BOTTOM - START_AREA
    if (startVisible !== this.startVisible) {
      this.startVisible = startVisible
      this.onStartVisible(startVisible)
    }
  }

  drawClouds() {
    const { width, height, zoom } = this.screen
    const widest = widestZoom(width, height)
    const top = WORLD_BOTTOM - height / widest
    this.clouds.fill(width / widest, top, this.walkingBlockSize / zoom)
    const { cloudsParted, time } = this.intro
    this.clouds.draw(cloudsParted, time, (x, y) => this.toScreen(x, y), this.view.zoom)
  }

  /** The filter's block size while walking, in whole screen pixels. */
  get walkingBlockSize() {
    return Math.max(1, Math.round(PIXEL_SIZE * this.screen.zoom))
  }

  /**
   * Keep the camera on whole screen pixels, so the world and the filter's blocks move
   * in step. In between, the blocks would pick up slightly different parts of the
   * world each frame, which shows as jitter when moving slowly. Not while zooming:
   * there, rounding would make the picture wobble instead.
   */
  roundCamera() {
    const { view, screen } = this
    if (view.zoom !== screen.zoom) return
    const origin = this.toScreen(0, 0)
    view.x = (screen.width / 2 - Math.round(origin.x)) / view.zoom
    view.y = (screen.height / 2 - Math.round(origin.y)) / view.zoom
  }

  /**
   * Fix the filter's blocks to the world, so they grow and shrink with the camera
   * like the pixels of a sprite. They are whole screen pixels while walking, which
   * keeps them all the same size; in between, zooming stretches them.
   */
  alignBlocks() {
    const zoomed = this.view.zoom / this.screen.zoom
    const origin = this.toScreen(0, 0)
    const atRest = zoomed === 1
    this.retro.blockSize = PIXEL_SIZE ? this.walkingBlockSize * zoomed : 1
    this.retro.originX = atRest ? Math.round(origin.x) : origin.x
    this.retro.originY = atRest ? Math.round(origin.y) : origin.y
  }

  /** Blend from the page to the exhibit by however far its frame has stretched. */
  leanToward(stand) {
    const { cameraX, zoom } = openedLayout(this.screen.width, this.screen.height)
    const amount = stand.stretched
    this.view.x = stand.side * cameraX * amount
    this.view.y = Phaser.Math.Linear(this.view.y, stand.y, amount)
    this.view.zoom *= (zoom / this.view.zoom) ** amount
  }

  moveFrames(seconds) {
    const opened = openedLayout(this.screen.width, this.screen.height)
    const time = this.reducedMotion ? 1 : seconds
    const opening = this.mode === 'opening' || this.mode === 'viewing'
    for (const stand of this.stands) {
      stand.animate(opening && stand === this.activeStand, opened, time)
    }
    if (!this.activeStand && this.cameraStand?.progress === 0) this.cameraStand = null
    if (this.mode === 'opening' && this.activeStand.progress === 1) {
      this.mode = 'viewing'
      this.onOpen(this.activeStand.exhibit.id)
    }
  }

  toScreen(x, y) {
    return {
      x: (x - this.view.x) * this.view.zoom + this.screen.width / 2,
      y: (y - this.view.y) * this.view.zoom + this.screen.height / 2,
    }
  }

  /** Posters and titles fade as an exhibit opens: its frame covers its neighbours. */
  reportOverlay() {
    const opening = this.cameraStand?.stretched ?? 0
    const places = this.stands.map(({ visible, paperBounds, titleSpot }) => ({
      poster: { ...this.posterRect(paperBounds), opacity: visible ? Math.max(0, 1 - opening * 1.5) : 0 },
      title: {
        ...this.toScreen(titleSpot.x, titleSpot.y),
        scale: this.view.zoom / this.screen.zoom,
        opacity: visible ? 1 - opening : 0,
      },
    }))
    this.onOverlayMove(places, this.screen.zoom)
  }

  /** Screen rectangle of a frame's paper, lined up with the filter's blocks so no gap shows. */
  posterRect({ x, y, width, height }) {
    const { blockSize, originX, originY } = this.retro ?? { blockSize: 1, originX: 0, originY: 0 }
    const snap = (value, origin) =>
      Math.round(Math.round((value - origin) / blockSize) * blockSize + origin)
    const start = this.toScreen(x, y)
    const end = this.toScreen(x + width, y + height)
    const left = snap(start.x, originX)
    const top = snap(start.y, originY)
    return { left, top, width: snap(end.x, originX) - left, height: snap(end.y, originY) - top }
  }

  /** Keep React's content pinned to the paper, in screen pixels. */
  reportFrame() {
    const { zoom } = this.view
    const paper = this.activeStand.paperBounds
    const corner = this.toScreen(paper.x, paper.y)
    this.onFrameMove({
      left: corner.x,
      top: corner.y,
      width: paper.width * zoom,
      height: paper.height * zoom,
    })
  }
}
