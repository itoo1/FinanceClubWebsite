import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CloseIcon } from './Icons'
import { byDate, EVENT_CATEGORIES } from '../content'

// Lista de eventos con filtro por categoría y ficha emergente al hacer clic.
export default function EventsBrowser({ events = [], filters = false, limit }) {
  const [cat, setCat] = useState('Todos')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!selected) return
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected])

  const sorted = [...events].sort(byDate)
  const list = (cat === 'Todos' ? sorted : sorted.filter((e) => e.category === cat)).slice(0, limit)

  return (
    <>
      {filters && (
        <div className="tabs" role="group" aria-label="Filtrar por categoría">
          {EVENT_CATEGORIES.map((c) => (
            <button key={c} className="tab" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      )}
      <div data-stagger="110">
        {list.map((ev, i) => (
          <button className="event-row reveal" data-from={i % 2 ? 'right' : 'left'} key={ev.id} onClick={() => setSelected(ev)}>
            <span className="date-box"><b>{ev.day}</b><span>{ev.month}</span></span>
            <span>
              <span className="tag tag--blue">{ev.category}</span>
              <span className="tag">{ev.format}</span>
              <h3>{ev.name}</h3>
              <span className="event-meta">{ev.time} · {ev.location}</span>
            </span>
            <span className="arrow" aria-hidden="true">→</span>
          </button>
        ))}
        {list.length === 0 && <p className="empty">No hay eventos en esta categoría por ahora.</p>}
      </div>

      {selected && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={selected.name} onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn" aria-label="Cerrar" onClick={() => setSelected(null)}><CloseIcon /></button>
            <span className="tag tag--blue">{selected.category}</span>
            <h2>{selected.name}</h2>
            <p>{selected.desc}</p>
            <dl className="meta-table">
              <dt>Fecha</dt><dd>{selected.day} {selected.month}</dd>
              <dt>Hora</dt><dd>{selected.time}</dd>
              <dt>Lugar</dt><dd>{selected.location}</dd>
              <dt>Formato</dt><dd>{selected.format}</dd>
            </dl>
            <Link to={`/contacto?evento=${encodeURIComponent(selected.name)}`} className="btn btn--blue">Quiero participar →</Link>
          </div>
        </div>
      )}
    </>
  )
}
