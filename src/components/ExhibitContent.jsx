import { useEffect, useRef } from 'react'
import './ExhibitContent.css'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/** The clip, text and link that fade in on an exhibit's stretched frame. */
export default function ExhibitContent({ exhibit, onClose }) {
  const ref = useRef(null)
  const { title, description, video, poster, link } = exhibit

  // Move keyboard focus here, and give it back afterwards
  useEffect(() => {
    const content = ref.current
    const previous = document.activeElement
    content.focus({ preventScroll: true })
    return () => {
      const current = document.activeElement
      if (current === document.body || content.contains(current)) previous?.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <section
      ref={ref}
      className="exhibit"
      tabIndex={-1}
      aria-labelledby="exhibit-title"
      onKeyDown={(event) => {
        // Arrow keys on the video or buttons are for them, not for walking away
        if (event.target !== ref.current && event.key !== 'Escape') event.stopPropagation()
      }}
    >
      <div className="exhibit-media">
        {video ? (
          <video
            src={video}
            poster={poster ?? undefined}
            autoPlay={!reducedMotion.matches}
            muted
            loop
            playsInline
            controls
            aria-label={`${title} gameplay clip`}
          />
        ) : (
          poster && <img src={poster} alt={`${title} poster`} decoding="async" />
        )}
      </div>
      <div className="exhibit-text">
        <h2 id="exhibit-title">{title}</h2>
        <p>{description}</p>
        <div className="exhibit-actions">
          {link && (
            <a href={link.url} target="_blank" rel="noreferrer">
              {link.label}
            </a>
          )}
          <button type="button" onClick={onClose}>
            Back to the tree
          </button>
        </div>
      </div>
    </section>
  )
}
