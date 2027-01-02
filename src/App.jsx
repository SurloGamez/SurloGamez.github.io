import { useCallback, useEffect, useRef, useState } from 'react'
import ExhibitContent from './components/ExhibitContent.jsx'
import TreeOverlay from './components/TreeOverlay.jsx'
import { exhibits } from './data/exhibits.js'
import { createGallery } from './game/createGallery.js'

const FADE_OUT_MS = 200

export default function App() {
  const stageRef = useRef(null)
  const spacerRef = useRef(null)
  const overlayRef = useRef(null)
  const cloudsRef = useRef(null)
  const slotRef = useRef(null)
  const galleryRef = useRef(null)
  const closingRef = useRef(false)
  const [introDone, setIntroDone] = useState(false)
  const [openId, setOpenId] = useState(null)
  const [startVisible, setStartVisible] = useState(true)
  const openExhibit = exhibits.find((exhibit) => exhibit.id === openId)

  // Fade the content out, then let the frame shrink back
  const close = useCallback(async () => {
    const content = slotRef.current.firstElementChild
    if (!content || closingRef.current) return
    closingRef.current = true
    try {
      await content.animate({ opacity: 0 }, { duration: FADE_OUT_MS, fill: 'forwards' }).finished
    } finally {
      closingRef.current = false
      setOpenId(null)
      galleryRef.current.closeExhibit()
    }
  }, [])

  useEffect(() => {
    const gallery = createGallery({
      parent: stageRef.current,
      spacer: spacerRef.current,
      cloudCanvas: cloudsRef.current,
      exhibits,
      onIntroEnd: () => setIntroDone(true),
      onOpen: setOpenId,
      onLeave: close,
      // Runs every frame, so it skips React state
      onFrameMove: (rect) => {
        for (const side in rect) slotRef.current.style[side] = `${rect[side]}px`
      },
      onOverlayMove: (places, zoom) => overlayRef.current?.move(places, zoom),
      onStartVisible: setStartVisible,
    })
    galleryRef.current = gallery
    return () => gallery.destroy()
  }, [close])

  return (
    <main>
      {/* Gives the page its height; the world is drawn on the fixed stage in front */}
      <div ref={spacerRef} />
      <div ref={stageRef} className="stage" />

      <TreeOverlay ref={overlayRef} exhibits={exhibits} />
      <canvas ref={cloudsRef} className="clouds" aria-hidden="true" hidden />

      <header className={introDone && startVisible ? 'hud' : 'hud hud-away'}>
        <h1>SurloGamez</h1>
        <p>Scroll up to climb the tree. Click an exhibit to visit it, or walk with WASD or arrow keys.</p>
      </header>

      {!introDone && (
        <button type="button" className="skip" onClick={() => galleryRef.current.skipIntro()}>
          Skip intro
        </button>
      )}

      {/* The world is a <canvas>, so this gives keyboard and screen reader users the same exhibits */}
      <nav className="exhibit-list" aria-label="Exhibits">
        {exhibits.map(({ id, title }) => (
          <button key={id} type="button" onClick={() => galleryRef.current.walkToExhibit(id)}>
            {title}
          </button>
        ))}
      </nav>

      <div ref={slotRef} className="exhibit-slot">
        {openExhibit && <ExhibitContent key={openId} exhibit={openExhibit} onClose={close} />}
      </div>
    </main>
  )
}
