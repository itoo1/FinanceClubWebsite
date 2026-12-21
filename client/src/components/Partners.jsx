import { Link } from 'react-router-dom'
import { PARTNERS } from '../content'

// Colaboradores en cuadrícula: nombre en serif como protagonista, sin logos
export default function Partners() {
  return (
    <div className="pg" data-stagger="90">
      {PARTNERS.map((p) => (
        <article className="pg-card reveal" data-from="up" key={p.name}>
          <div className="pg-top">
            <span className="pg-cat">{p.cat}</span>
          </div>
          <h3>{p.name}</h3>
          <p>{p.desc}</p>
          <span className="pg-tag">{p.tag}</span>
        </article>
      ))}
      <Link to="/contacto#empresas" className="pg-card pg-card--cta reveal" data-from="up">
        <div className="pg-top"><span className="pg-cat">Alianzas</span></div>
        <h3>¿Tu empresa?</h3>
        <p>Charlas, visitas, mentorías o desafíos de caso. Conversemos sobre cómo colaborar con el club.</p>
        <span className="pg-tag">Conversemos <span aria-hidden="true">→</span></span>
      </Link>
    </div>
  )
}
