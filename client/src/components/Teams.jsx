import { Link } from 'react-router-dom'
import { TEAMS } from '../content'

// Lista de equipos de trabajo (fondo oscuro)
export default function Teams() {
  return (
    <div data-stagger="120">
      {TEAMS.map((t) => (
        <Link to={`/directorio?area=${encodeURIComponent(t.name)}`} className="division-row reveal" data-from="up" key={t.name}>
          <span>{t.num}</span>
          <h3>{t.name}</h3>
          <div>
            <p>{t.body}</p>
            <div className="mini-tags">{t.tags.map((x) => <span key={x}>{x}</span>)}</div>
          </div>
          <span className="arrow" aria-hidden="true">→</span>
        </Link>
      ))}
    </div>
  )
}
