import { useCallback, useEffect, useRef, useState } from 'react'
import { MILESTONES } from '../content'

// Línea de tiempo horizontal con botones
export default function Milestones() {
  const track = useRef(null)
  const [nav, setNav] = useState({ prev: false, next: true })
  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setNav({ prev: el.scrollLeft > 4, next: el.scrollLeft < max - 4 })
  }, [])
  useEffect(() => { update() }, [update])
  const move = (dir) => track.current?.scrollBy({ left: track.current.clientWidth * 0.5 * dir, behavior: 'smooth' })

  return (
    <>
      <div className="carousel-head">
        <span className="label" style={{ color: 'rgba(255,255,255,.7)' }}>Hitos 2026</span>
        <div className="carousel-btns">
          <button aria-label="Anterior" disabled={!nav.prev} onClick={() => move(-1)}>←</button>
          <button aria-label="Siguiente" disabled={!nav.next} onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div className="track" ref={track} onScroll={update} data-stagger="120">
        {MILESTONES.map((m) => (
          <div className="milestone reveal" data-from="right" key={m.year + m.title}>
            <div className="year">{m.year}</div>
            <h3>{m.title}</h3>
            <p>{m.body}</p>
          </div>
        ))}
      </div>
    </>
  )
}
