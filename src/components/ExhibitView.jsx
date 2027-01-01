import { useEffect, useRef } from 'react'
import './ExhibitView.css'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

export default function ExhibitView({ exhibit, onClose }) {
  const dialogRef = useRef(null)
  const { title, description, video, poster, link } = exhibit

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal()
  }, [])

  const close = () => dialogRef.current.close()

  return (
    <dialog
      ref={dialogRef}
      className="exhibit"
      aria-labelledby="exhibit-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close() // backdrop
      }}
    >
      <div className="exhibit-body">
        <div className="exhibit-canvas">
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
            poster && <img src={poster} alt={`${title} screenshot`} />
          )}
        </div>
        <div className="exhibit-plaque">
          <h2 id="exhibit-title">{title}</h2>
          <p>{description}</p>
          <div className="exhibit-actions">
            {link && (
              <a href={link.url} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            )}
            <button type="button" onClick={close}>
              Back to the road
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
