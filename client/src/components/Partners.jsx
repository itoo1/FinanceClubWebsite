import { Link } from 'react-router-dom'
import { PARTNERS } from '../content'

// Colaboradores en cuadrícula: logo como protagonista, rubro y tipo de relación
export default function Partners() {
  return (
    <div className="pg" data-stagger="90">
      {PARTNERS.map((p) => (
        <article className="pg-card reveal" data-from="up" key={p.name}>
          <div className="pg-top">
            <span className="pg-cat">{p.cat}</span>
          </div>
          <div className="pg-logo-box">
            {p.logo ? <img src={p.logo} alt={p.name} className={`pg-logo ${p.logoClass || ''}`} loading="lazy" /> : <h3>{p.name}</h3>}
          </div>
          <span className="pg-tag">{p.tag}</span>
        </article>
      ))}
      <Link to="/contacto#empresas" className="pg-card pg-card--cta reveal" data-from="up">
        <div className="pg-top"><span className="pg-cat">Alianzas</span></div>
        <div className="pg-logo-box"><h3>¿Tu empresa?</h3></div>
        <span className="pg-tag">Conversemos <span aria-hidden="true">→</span></span>
      </Link>
    </div>
  )
}
