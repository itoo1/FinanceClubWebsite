import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CloseIcon } from './Icons'
import { byDate, EVENT_CATEGORIES, eventImage, monthName } from '../content'

const isToday = (ev) => {
  const now = new Date()
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
  return months[now.getMonth()] === ev.month && now.getDate() === parseInt(ev.day)
}

// Lista editorial de eventos: fecha grande, título en serif, datos y foto a la derecha.
// Con `sidebar`, las categorías van en una columna lateral tipo acordeón.
export default function EventsBrowser({ events = [], sidebar = false, limit, title }) {
  const [cat, setCat] = useState('Todos')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!selected) return
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected])

  const sorted = [...events].sort(byDate)
  const count = (c) => (c === 'Todos' ? sorted.length : sorted.filter((e) => e.category === c).length)
  const list = (cat === 'Todos' ? sorted : sorted.filter((e) => e.category === cat)).slice(0, limit)

  const rows = (
    <div className="ev-list" data-stagger="110">
      {list.map((ev) => (
        <div className="reveal" data-from="up" key={ev.id}>
          <button className="ev-row" onClick={() => setSelected(ev)}>
            <span className="ev-text">
              <span className="ev-date">{isToday(ev) ? 'Hoy' : `${parseInt(ev.day)} de ${monthName(ev.month)}`}</span>
              <span className="ev-title">{ev.name}</span>
              <span className="ev-meta">
                <span>{ev.time === '00:00' ? 'Todo el día' : `${ev.time} h`}</span>
                <span>{ev.location}</span>
                <span>{ev.category}</span>
              </span>
            </span>
            <span className="ev-img"><img src={eventImage(ev)} alt="" loading="lazy" /></span>
          </button>
        </div>
      ))}
      {list.length === 0 && <p className="empty">No hay eventos en esta categoría por ahora.</p>}
    </div>
  )

  return (
    <>
      {sidebar ? (
        <div className="ev-layout">
          <aside className="ev-side">
            <h2>Categorías</h2>
            <ul>
              {EVENT_CATEGORIES.map((c) => (
                <li key={c}>
                  <button type="button" className={`ev-cat${cat === c ? ' is-active' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>
                    <span>{c}</span>
                    <small>{count(c)}</small>
                  </button>
                </li>
              ))}
            </ul>
            <Link to="/contacto#empresas" className="btn btn--blue ev-propose">Proponer un evento</Link>
          </aside>
          <div className="ev-main">
            {title && <h2 className="ev-heading">{title}</h2>}
            {rows}
          </div>
        </div>
      ) : rows}

      {selected && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={selected.name} onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn" aria-label="Cerrar" onClick={() => setSelected(null)}><CloseIcon /></button>
            <span className="tag tag--blue">{selected.category}</span>
            <h2>{selected.name}</h2>
            <p>{selected.desc}</p>
            <dl className="meta-table">
              <dt>Fecha</dt><dd>{parseInt(selected.day)} de {monthName(selected.month)}</dd>
              <dt>Hora</dt><dd>{selected.time === '00:00' ? 'Todo el día' : selected.time}</dd>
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
