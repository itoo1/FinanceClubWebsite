import { useCallback, useEffect, useRef, useState } from 'react'
import { GALLERY } from '../content'

// Carrusel horizontal de experiencias: arrastre en móvil, botones y barra de progreso.
export default function Gallery() {
  const track = useRef(null)
  const [state, setState] = useState({ progress: 0, prev: false, next: true })

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setState({ progress: max > 0 ? el.scrollLeft / max : 0, prev: el.scrollLeft > 4, next: el.scrollLeft < max - 4 })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update])

  const move = (dir) => track.current?.scrollBy({ left: track.current.clientWidth * 0.7 * dir, behavior: 'smooth' })

  return (
    <div className="gallery">
      <div className="gallery-track" ref={track} onScroll={update} data-stagger="120">
        {GALLERY.map((g, i) => (
          <figure className="gallery-card reveal" data-from={i % 2 ? 'tilt' : 'up'} key={g.src}>
            <div className="gallery-img">
              <img src={g.src} alt={g.title} className="fill" loading="lazy" />
            </div>
            <figcaption>
              <small>{g.partner} · {g.location}</small>
              <span>{g.title}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="wrap gallery-controls">
        <div className="gallery-progress"><i style={{ transform: `scaleX(${Math.max(0.08, state.progress)})` }} /></div>
        <div className="round-btns">
          <button aria-label="Anterior" disabled={!state.prev} onClick={() => move(-1)}>←</button>
          <button aria-label="Siguiente" disabled={!state.next} onClick={() => move(1)}>→</button>
        </div>
      </div>
    </div>
  )
}
