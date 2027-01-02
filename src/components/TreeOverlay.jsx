import { useImperativeHandle, useRef } from 'react'
import './TreeOverlay.css'

/**
 * Posters and titles for the exhibits on the tree. They sit on top of the game's
 * canvas instead of in it, so the pixel filter never touches them. The game calls
 * `move` every frame to keep them lined up with their frames.
 */
export default function TreeOverlay({ exhibits, ref }) {
  const rootRef = useRef(null)

  useImperativeHandle(ref, () => ({
    // Writes styles directly, because React state would be too slow every frame
    move(places, zoom) {
      const root = rootRef.current
      root.style.setProperty('--zoom', zoom)
      places.forEach(({ poster, title }, index) => {
        const [image, label] = root.children[index].children
        image.style.left = `${poster.left}px`
        image.style.top = `${poster.top}px`
        image.style.width = `${poster.width}px`
        image.style.height = `${poster.height}px`
        image.style.opacity = poster.opacity

        // Whole pixels keep the letters sharp
        const [x, y] = [Math.round(title.x), Math.round(title.y)]
        label.style.transform = `translate(${x}px, ${y}px) scale(${title.scale.toFixed(3)})`
        label.style.opacity = title.opacity
      })
    },
  }), [])

  // Hidden from screen readers, which get the list of exhibit buttons instead
  return (
    <div ref={rootRef} className="tree-overlay" aria-hidden="true">
      {exhibits.map(({ id, title, poster }) => (
        <div key={id}>
          <div className="tree-poster">{poster && <img src={poster} alt="" decoding="async" />}</div>
          <div className="tree-title">
            <span>{title}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
