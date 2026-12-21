import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TEAMS } from '../content'

// Equipos de trabajo como acordeón (estilo Citadel): nombre grande y un botón + que despliega el detalle
export default function Teams() {
  const [open, setOpen] = useState(null)
  return (
    <div className="team-acc" data-stagger="120">
      {TEAMS.map((t, i) => {
        const isOpen = open === i
        const id = `team-panel-${i}`
        return (
          <div className="reveal" data-from="up" key={t.name}>
          <div className={`team-item${isOpen ? ' is-open' : ''}`}>
            <button type="button" className="team-head" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : i)}>
              <h3>{t.name}</h3>
              <span className="team-toggle" aria-hidden="true" />
            </button>
            <div className="team-panel" id={id} role="region" aria-label={t.name}>
              <div>
                <div className="team-panel-inner">
                  <p>{t.body}</p>
                  <div className="mini-tags">{t.tags.map((x) => <span key={x}>{x}</span>)}</div>
                  <Link to={`/directorio?area=${encodeURIComponent(t.name)}`} className="team-link" tabIndex={isOpen ? 0 : -1}>
                    Ver miembros del equipo →
                  </Link>
                </div>
              </div>
            </div>
          </div>
          </div>
        )
      })}
    </div>
  )
}
