import { useEffect, useRef, useState } from 'react'
import ExhibitView from './components/ExhibitView.jsx'
import { exhibits } from './data/exhibits.js'
import { createGallery } from './game/createGallery.js'

export default function App() {
  const stageRef = useRef(null)
  const galleryRef = useRef(null)
  const [openId, setOpenId] = useState(null)
  const [startVisible, setStartVisible] = useState(true)
  const openExhibit = exhibits.find((exhibit) => exhibit.id === openId)

  useEffect(() => {
    const gallery = createGallery({
      parent: stageRef.current,
      exhibits,
      onOpen: setOpenId,
      onStartVisible: setStartVisible,
    })
    galleryRef.current = gallery
    return () => gallery.destroy()
  }, [])

  function handleClose() {
    setOpenId(null)
    galleryRef.current.closeExhibit()
  }

  return (
    <main>
      <div ref={stageRef} className="stage" />

      <header className={startVisible ? 'hud' : 'hud hud-away'}>
        <h1>SurloGamez</h1>
        <p>Click an exhibit to visit it. Click the road, scroll, or use arrow keys to walk.</p>
      </header>

      {/* The world is a <canvas>, so this gives keyboard and screen reader users the same exhibits */}
      <nav className="exhibit-list" aria-label="Exhibits">
        {exhibits.map(({ id, title }) => (
          <button key={id} type="button" onClick={() => galleryRef.current.walkToExhibit(id)}>
            {title}
          </button>
        ))}
      </nav>

      {openExhibit && <ExhibitView exhibit={openExhibit} onClose={handleClose} />}
    </main>
  )
}
